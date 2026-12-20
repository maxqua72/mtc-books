<!-- Barra degli strumenti dell'editor: carattere, paragrafo, elenchi, link, tabelle, blocchi scacchistici e riferimenti -->
<template>
    <div ref="root"
        class="th-toolbar border-b border-neutral-200 px-2 py-1 bg-neutral-50 flex items-start gap-1 shrink-0">
        <span v-if="locked" class="text-xs font-medium text-neutral-500 px-1 h-7 flex items-center select-none">
            <i class="fa-solid fa-lock text-[10px] w-4"></i> {{ t('toolbar.readOnly') }}</span>

        <!-- Gruppi di strumenti. Con flex-wrap quelli che non entrano vanno a capo; a riga compressa
             (maxHeight = una riga) restano nascosti e si mostrano con il pulsante ⋮ -->
        <div v-show="!locked" ref="rowsEl" class="flex flex-wrap items-center gap-y-1 flex-1 min-w-0 overflow-hidden"
            :style="{ maxHeight: expanded ? 'none' : ROW_HEIGHT + 'px' }">

            <!-- 1. Formattazione del carattere -->
            <div class="tb-group">
                <button :class="[btn, editor.isActive('bold') ? on : off]" v-tooltip="t('toolbar.bold')"
                    @click="editor.chain().focus().toggleBold().run()"><i class="fa-solid fa-bold"></i></button>
                <button :class="[btn, editor.isActive('italic') ? on : off]" v-tooltip="t('toolbar.italic')"
                    @click="editor.chain().focus().toggleItalic().run()"><i class="fa-solid fa-italic"></i></button>
                <button :class="[btn, editor.isActive('underline') ? on : off]" v-tooltip="t('toolbar.underline')"
                    @click="editor.chain().focus().toggleUnderline().run()"><i
                        class="fa-solid fa-underline"></i></button>
                <button :class="[btn, editor.isActive('highlight') ? on : off]" v-tooltip="t('toolbar.highlight')"
                    @click="editor.chain().focus().toggleHighlight().run()"><i
                        class="fa-solid fa-highlighter"></i></button>

                <!-- Colore del testo -->
                <div class="flex items-center">
                    <label
                        class="relative p-1.5 rounded text-xs font-bold transition min-w-[28px] text-center cursor-pointer text-neutral-600 hover:bg-neutral-200"
                        v-tooltip="t('toolbar.textColor')">
                        <span class="block leading-none">A</span>
                        <span class="block h-[3px] mt-0.5 rounded-sm"
                            :style="{ backgroundColor: currentTextColor }"></span>
                        <input type="color" :value="currentTextColor" :aria-label="t('toolbar.textColor')"
                            @input="setTextColor(($event.target as HTMLInputElement).value)"
                            class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    </label>
                    <button v-if="hasTextColor" @mousedown.prevent @click="editor.chain().focus().unsetColor().run()"
                        class="p-1 rounded text-[10px] text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700"
                        v-tooltip="t('toolbar.resetColor')">✕</button>
                </div>
            </div>

            <!-- 2. Link -->
            <div class="tb-group">
                <ToolbarMenu :title="t('toolbar.link')" :active="editor.isActive('link')" panel-class="w-80 p-3"
                    @open="onLinkOpen">
                    <template #button><i class="fa-solid fa-link"></i></template>
                    <template #default="{ close }">
                        <label class="block text-[11px] font-medium text-neutral-500 mb-1">{{ t('toolbar.linkAddress') }}</label>
                        <input ref="linkInput" v-model="linkUrl" type="text" :placeholder="t('toolbar.linkPlaceholder')"
                            @keydown.enter.prevent="applyLink(close)"
                            class="w-full text-xs border border-neutral-200 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-neutral-500" />
                        <p v-if="linkError" class="text-[11px] text-red-600 mt-1">{{ linkError }}</p>
                        <p v-else-if="editor.state.selection.empty && !editor.isActive('link')"
                            class="text-[11px] text-neutral-500 mt-1">{{ t('toolbar.linkNoSelection') }}</p>
                        <div class="flex justify-between items-center mt-2">
                            <button v-if="editor.isActive('link')" @click="removeLink(close)"
                                class="text-[11px] font-semibold text-red-600 hover:underline">
                                <i class="fa-solid fa-link-slash mr-1"></i>{{ t('toolbar.removeLink') }}
                            </button>
                            <span v-else></span>
                            <button @click="applyLink(close)"
                                class="bg-neutral-900 text-white px-3 py-1 text-xs font-medium rounded hover:bg-neutral-800">{{ t('toolbar.apply') }}</button>
                        </div>
                    </template>
                </ToolbarMenu>
            </div>

            <!-- 3. Paragrafo: stile, elenchi, allineamento, rientro -->
            <div class="tb-group">
                <!-- Stili: titoli e testo -->
                <ToolbarMenu :title="t('toolbar.styles')" :active="editor.isActive('heading')" data-tour="styles">
                    <template #button><i class="fa-solid fa-heading"></i></template>
                    <template #default="{ close }">
                        <button role="menuitem" :class="item" @mousedown.prevent
                            @click="editor.chain().focus().setParagraph().run(); close()">
                            <i class="fa-solid fa-check w-3 text-[10px]"
                                :class="{ invisible: !editor.isActive('paragraph') }"></i>
                            {{ t('toolbar.normal') }}
                        </button>
                        <button role="menuitem" :class="item" @mousedown.prevent @click="setHeading(2); close()">
                            <i class="fa-solid fa-check w-3 text-[10px]"
                                :class="{ invisible: !editor.isActive('heading', { level: 2 }) }"></i>
                            <span class="font-bold text-sm">{{ t('toolbar.heading1') }}</span>
                        </button>
                        <button role="menuitem" :class="item" @mousedown.prevent @click="setHeading(3); close()">
                            <i class="fa-solid fa-check w-3 text-[10px]"
                                :class="{ invisible: !editor.isActive('heading', { level: 3 }) }"></i>
                            <span class="font-bold">{{ t('toolbar.heading2') }}</span>
                        </button>
                        <button role="menuitem" :class="item" @mousedown.prevent @click="setHeading(4); close()">
                            <i class="fa-solid fa-check w-3 text-[10px]"
                                :class="{ invisible: !editor.isActive('heading', { level: 4 }) }"></i>
                            <span class="font-semibold">{{ t('toolbar.heading3') }}</span>
                        </button>
                    </template>
                </ToolbarMenu>

                <!-- Elenchi -->
                <ToolbarMenu :title="t('toolbar.lists')" :active="editor.isActive('bulletList') || editor.isActive('orderedList')">
                    <template #button>
                        <i :class="['fa-solid', editor.isActive('orderedList') ? 'fa-list-ol' : 'fa-list-ul']"></i>
                    </template>
                    <template #default="{ close }">
                        <button role="menuitem" :class="item" @mousedown.prevent
                            @click="editor.chain().focus().toggleBulletList().run(); close()">
                            <i class="fa-solid fa-list-ul w-4 text-center"></i> {{ t('toolbar.bulletList') }}
                            <i v-if="editor.isActive('bulletList')" class="fa-solid fa-check ml-auto text-[10px]"></i>
                        </button>
                        <button role="menuitem" :class="item" @mousedown.prevent
                            @click="editor.chain().focus().toggleOrderedList().run(); close()">
                            <i class="fa-solid fa-list-ol w-4 text-center"></i> {{ t('toolbar.orderedList') }}
                            <i v-if="editor.isActive('orderedList')" class="fa-solid fa-check ml-auto text-[10px]"></i>
                        </button>
                    </template>
                </ToolbarMenu>

                <!-- Allineamento: quattro pulsanti se c'è spazio, un solo menu se la finestra si restringe -->
                <template v-if="!compact">
                    <button v-for="a in ALIGNS" :key="a.value"
                        :class="[btn, editor.isActive({ textAlign: a.value }) ? on : off]" v-tooltip="t(a.label)"
                        @click="editor.chain().focus().setTextAlign(a.value).run()">
                        <i :class="['fa-solid', a.icon]"></i>
                    </button>
                </template>
                <ToolbarMenu v-else :title="t('toolbar.alignment')">
                    <template #button><i :class="['fa-solid', currentAlign.icon]"></i></template>
                    <template #default="{ close }">
                        <button v-for="a in ALIGNS" :key="a.value" role="menuitem" :class="item" @mousedown.prevent
                            @click="editor.chain().focus().setTextAlign(a.value).run(); close()">
                            <i :class="['fa-solid', a.icon, 'w-4 text-center']"></i> {{ t(a.label) }}
                            <i v-if="currentAlign.value === a.value" class="fa-solid fa-check ml-auto text-[10px]"></i>
                        </button>
                    </template>
                </ToolbarMenu>

                <!-- Rientro -->
                <button :class="[btn, off]" v-tooltip="t('toolbar.outdent')" :disabled="!editor.can().outdent()"
                    @click="editor.chain().focus().outdent().run()"><i class="fa-solid fa-outdent"></i></button>
                <button :class="[btn, off]" v-tooltip="t('toolbar.indent')" :disabled="!editor.can().indent()"
                    @click="editor.chain().focus().indent().run()"><i class="fa-solid fa-indent"></i></button>
            </div>

            <!-- 4. Tabella (testo e diagrammi in celle) e riquadro -->
            <div class="tb-group">
                <TableMenu :editor="editor" />
                <BoxMenu :editor="editor" />
            </div>

            <!-- 5. Scacchi: blocchi di mosse e riferimenti -->
            <div class="tb-group">
                <button @click="emit('insertTreeBlock')" :class="[btn, off]" data-tour="tree-block" v-tooltip="t('toolbar.insertTree')">
                    <i class="fa-solid fa-chess-knight"></i>
                </button>

                <button @click="emit('splitTreeBlock')" :disabled="!canSplitBlock" :class="[btn, off]"
                    v-tooltip="!canSplitBlock
                        ? t('toolbar.splitNeedsMove')
                        : splitInVariation
                            ? t('toolbar.splitVariation')
                            : t('toolbar.split')">
                    <i class="fa-solid fa-scissors"></i>
                </button>

                <button @click="emit('mergeTreeBlock')" :disabled="!mergeTarget" :class="[btn, off]"
                    v-tooltip="mergeTarget
                        ? t('toolbar.merge', { title: mergeTarget.title })
                        : t('toolbar.mergeNeedsBlock')">
                    <i class="fa-solid fa-object-group"></i>
                </button>

                <button @mousedown.prevent @click="emit('pasteTreeBlock')" :disabled="!treeStore.clipboard" :class="[btn, off]"
                    v-tooltip="treeStore.clipboard ? t('toolbar.paste', { title: treeStore.clipboard.tree.title }) : t('toolbar.pasteNeedsCopy')">
                    <i class="fa-solid fa-paste"></i>
                </button>

                <button @mousedown.prevent @click="emit('convertDictatedMoves')" :disabled="locked" :class="[btn, off]"
                    v-tooltip="t('toolbar.convert')">
                    <i class="fa-solid fa-microphone-lines"></i>
                </button>

                <!-- Inserisci riferimento: a un diagramma, a un capitolo o paragrafo, oppure «Soluzione di…» un esercizio.
                     Tutti i pulsanti hanno @mousedown.prevent: il cursore resta nel testo o nel commento -->
                <ToolbarMenu data-tour="insert-ref"
                    :title="hasRefTargets ? t('toolbar.insertRef') : t('toolbar.noRefTargets')"
                    :disabled="!hasRefTargets" panel-class="w-96">
                    <template #button><i class="fa-solid fa-hashtag"></i></template>
                    <template #default="{ close }">
                        <div class="flex gap-1 px-2 pb-1 border-b border-neutral-100" role="group" :aria-label="t('ref.kinds')">
                            <button v-for="k in REF_KINDS" :key="k.id" type="button" @mousedown.prevent @click="refKind = k.id"
                                :aria-pressed="refKind === k.id"
                                class="px-2 py-1 rounded text-xs font-medium transition whitespace-nowrap"
                                :class="refKind === k.id ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'">
                                {{ t(k.label) }}
                            </button>
                        </div>

                        <div v-if="refKind === 'heading'" class="flex gap-1 px-2 py-1 border-b border-neutral-100 text-[11px]"
                            role="group" :aria-label="t('ref.format')">
                            <button v-for="f in REF_FORMATS" :key="f.id" type="button" @mousedown.prevent @click="refFormat = f.id"
                                :aria-pressed="refFormat === f.id" class="px-2 py-0.5 rounded border transition"
                                :class="refFormat === f.id ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500 hover:text-neutral-800'">
                                {{ t(f.label) }}
                            </button>
                        </div>
                        <p v-if="refKind === 'solution'" class="px-3 py-1.5 text-[11px] text-neutral-500 leading-snug border-b border-neutral-100">
                            {{ t('ref.solutionHint') }}
                        </p>

                        <div class="max-h-72 overflow-y-auto py-1">
                            <template v-if="refKind === 'heading'">
                                <button v-for="h in bookStore.headingList" :key="h.id" role="menuitem" @mousedown.prevent
                                    @click="insertHeadingRef(h.id); close()"
                                    class="w-full text-left py-1.5 pr-3 text-xs hover:bg-neutral-100 flex gap-2 items-baseline"
                                    :style="{ paddingLeft: `${0.75 + (Number(h.level) - 1) * 0.75}rem` }">
                                    <span v-if="h.number" class="font-bold tabular-nums text-neutral-900 shrink-0">{{ h.number }}</span>
                                    <span class="truncate" :class="h.level === '1' ? 'text-neutral-900 font-medium' : 'text-neutral-600'">{{ h.title }}</span>
                                </button>
                                <p v-if="!bookStore.headingList.length" class="px-3 py-1.5 text-xs text-neutral-500">{{ t('toolbar.noHeadings') }}</p>
                            </template>
                            <template v-else>
                                <button v-for="d in bookStore.diagramList" :key="d.id" role="menuitem" @mousedown.prevent
                                    @click="refKind === 'solution' ? insertSolution(d.id) : insertRef(d); close()"
                                    class="w-full text-left px-3 py-1.5 text-xs hover:bg-neutral-100 flex gap-2 items-baseline">
                                    <span class="font-bold tabular-nums text-neutral-900 shrink-0">{{ d.label }}</span>
                                    <span class="text-neutral-500 truncate">{{ d.caption || t('toolbar.noCaption') }}</span>
                                    <i v-if="refKind === 'solution' && bookStore.solutionPlaces.has(d.id)"
                                        class="fa-solid fa-check text-[10px] text-neutral-400 ml-auto shrink-0"
                                        :title="t('ref.hasSolution')"></i>
                                </button>
                                <p v-if="!bookStore.diagramList.length" class="px-3 py-1.5 text-xs text-neutral-500">{{ t('toolbar.noDiagrams') }}</p>
                            </template>
                        </div>
                    </template>
                </ToolbarMenu>
            </div>
        </div>

        <!-- Destra: pulsante «altro» (solo se qualcosa non entra) e zoom -->
        <div class="flex items-center gap-1 ml-auto shrink-0 h-7">
            <!-- Cerca: anche in sola lettura -->
            <button @mousedown.prevent @click="emit('openSearch')" data-tour="search" :class="[btn, search.open ? on : off]"
                v-tooltip="t('search.open')" :aria-label="t('search.open')">
                <i class="fa-solid fa-magnifying-glass"></i>
            </button>
            <button v-if="!locked && hasOverflow" @mousedown.prevent @click="expanded = !expanded" data-tour="more-tools"
                :class="[btn, expanded ? on : off]" v-tooltip="expanded ? t('toolbar.less') : t('toolbar.more')"
                :aria-expanded="expanded">
                <i class="fa-solid fa-ellipsis-vertical"></i>
            </button>

            <div class="flex items-center gap-1 border-l border-neutral-200 pl-2">
                <span class="text-xs text-neutral-500 font-medium select-none flex items-center gap-1">
                    <i class="fa-solid fa-magnifying-glass-plus text-[10px]"></i> {{ t('toolbar.zoom') }}
                </span>
                <select :value="zoom" @change="e => emit('update:zoom', (e.target as HTMLSelectElement).value)"
                    class="text-xs bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-medium py-1 px-2 rounded border border-neutral-300 focus:outline-none cursor-pointer">
                    <option value="fit-width">{{ t('toolbar.fitWidth') }}</option>
                    <option value="50">50%</option>
                    <option value="75">75%</option>
                    <option value="100">100% (A4)</option>
                    <option value="125">125%</option>
                    <option value="150">150%</option>
                </select>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Editor } from '@tiptap/vue-3'
import { useChessTreeStore } from '../stores/chessTreeStore'
import { useChessBookStore } from '../stores/chessBookStore'
import ToolbarMenu from './toolbar/ToolbarMenu.vue'
import TableMenu from './toolbar/TableMenu.vue'
import BoxMenu from './toolbar/BoxMenu.vue'
import { vTooltip } from '../directives/tooltip'
import { TOC_LEVELS } from '../extensions/CustomHeading'
import { canSplitAt, findMergeableChild } from '../utils/treeOps'
import { insertDiagramRefInComment, insertSectionRefInComment } from '../utils/diagramRefs'
import { sectionRefLabel } from '../extensions/SectionRef'
import type { SectionRefFormat } from '../utils/headingNumbering'
import { treeIdsInDoc } from '../utils/editorDoc'
import { search } from '../composables/useBookSearch'
import { t, type UiKey } from '../i18n'

const props = defineProps<{
    editor: Editor,
    zoom?: string
}>()

const emit = defineEmits<{
    (e: 'insertTreeBlock'): void
    (e: 'splitTreeBlock'): void
    (e: 'pasteTreeBlock'): void
    (e: 'update:zoom', zoom: string): void
    (e: 'mergeTreeBlock'): void
    (e: 'convertDictatedMoves'): void
    (e: 'openSearch'): void
}>()

const treeStore = useChessTreeStore()
const bookStore = useChessBookStore()
const locked = computed(() => bookStore.isLocked)

// --- Classi comuni ---
const btn = 'w-7 h-7 rounded text-xs transition flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent'
const on = 'bg-black text-white'
const off = 'text-neutral-600 hover:bg-neutral-200'
const item = 'w-full text-left px-3 py-1.5 text-xs flex items-center gap-2 hover:bg-neutral-100'

// ---------------------------------------------------------------------------
// Riga compressa (pulsante ⋮) e modalità compatta
// ---------------------------------------------------------------------------
const ROW_HEIGHT = 28            // altezza di una riga (h-7)
const COMPACT_BELOW = 1000       // sotto questa larghezza (px) l'allineamento diventa un menu

const root = ref<HTMLElement | null>(null)
const rowsEl = ref<HTMLElement | null>(null)
const expanded = ref(false)
const hasOverflow = ref(false)
const compact = ref(false)
let observer: ResizeObserver | null = null

// C'è overflow se almeno un gruppo è andato a capo (offsetTop maggiore di quello del primo)
const measureOverflow = () => {
    const kids = Array.from(rowsEl.value?.children ?? []) as HTMLElement[]
    const top0 = kids[0]?.offsetTop ?? 0
    hasOverflow.value = !locked.value && kids.some(k => k.offsetTop > top0 + 4)
    if (!hasOverflow.value) expanded.value = false
}

const update = () => {
    compact.value = root.value ? root.value.clientWidth < COMPACT_BELOW : false
    nextTick(measureOverflow)   // dopo che il cambio di modalità ha ridisegnato i gruppi
}

onMounted(() => {
    if (!root.value) return
    observer = new ResizeObserver(update)
    observer.observe(root.value)
    // anche i gruppi: cambiano larghezza quando compare, ad esempio, il pulsante ✕ del colore
    Array.from(rowsEl.value?.children ?? []).forEach(k => observer!.observe(k))
    update()
})
onBeforeUnmount(() => observer?.disconnect())
watch(locked, () => nextTick(measureOverflow))

// ---------------------------------------------------------------------------
// Titoli
// ---------------------------------------------------------------------------
const setHeading = (level: 2 | 3 | 4) =>
    props.editor.chain().focus().toggleHeading({ level })
        .updateAttributes('heading', { 'toc-level': TOC_LEVELS[level] }).run()

// ---------------------------------------------------------------------------
// Allineamento
// ---------------------------------------------------------------------------
const ALIGNS: { value: string; icon: string; label: UiKey }[] = [
    { value: 'left', icon: 'fa-align-left', label: 'toolbar.alignLeft' },
    { value: 'center', icon: 'fa-align-center', label: 'toolbar.alignCenter' },
    { value: 'right', icon: 'fa-align-right', label: 'toolbar.alignRight' },
    { value: 'justify', icon: 'fa-align-justify', label: 'toolbar.justify' },
]
const currentAlign = computed(() =>
    ALIGNS.find(a => props.editor.isActive({ textAlign: a.value })) ?? ALIGNS[0]
)

// ---------------------------------------------------------------------------
// Link
// ---------------------------------------------------------------------------
const linkUrl = ref('')
const linkError = ref('')
const linkInput = ref<HTMLInputElement | null>(null)

const ALLOWED_LINK = /^(https?:|mailto:|tel:)/i

const normalizeUrl = (raw: string): string => {
    const v = raw.trim()
    if (!v) return ''
    if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return v                       // ha già uno schema
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return `mailto:${v}`     // indirizzo e-mail
    return `https://${v}`
}

const onLinkOpen = async () => {
    linkUrl.value = props.editor.getAttributes('link').href ?? ''
    linkError.value = ''
    await nextTick()
    linkInput.value?.focus()
    linkInput.value?.select()
}

const applyLink = (close: () => void) => {
    const href = normalizeUrl(linkUrl.value)
    if (!href) return removeLink(close)
    if (!ALLOWED_LINK.test(href)) {
        linkError.value = t('toolbar.linkNotAllowed')
        return
    }
    const ed = props.editor
    if (ed.state.selection.empty && !ed.isActive('link')) {
        // niente testo selezionato: l'indirizzo stesso diventa il testo del link
        ed.chain().focus().insertContent({
            type: 'text',
            text: href.replace(/^(mailto:|tel:)/i, ''),
            marks: [{ type: 'link', attrs: { href } }],
        }).run()
    } else {
        ed.chain().focus().extendMarkRange('link').setLink({ href }).run()
    }
    close()
}

const removeLink = (close: () => void) => {
    props.editor.chain().focus().extendMarkRange('link').unsetLink().run()
    close()
}

// ---------------------------------------------------------------------------
// Riferimenti a diagrammi, divisione blocco
// ---------------------------------------------------------------------------
const REF_KINDS = [
    { id: 'diagram', label: 'ref.kind.diagram' },
    { id: 'heading', label: 'ref.kind.heading' },
    { id: 'solution', label: 'ref.kind.solution' },
] as const
const REF_FORMATS = [
    { id: 'number', label: 'ref.format.number' },
    { id: 'full', label: 'ref.format.full' },
] as const
const refKind = ref<(typeof REF_KINDS)[number]['id']>('diagram')
const refFormat = ref<SectionRefFormat>('number')
const hasRefTargets = computed(() => bookStore.diagramList.length > 0 || bookStore.headingList.length > 0)

const insertRef = (d: { id: string; label: string }) => {
    // Se il cursore è in un commento di mossa, il riferimento va lì; altrimenti nel testo
    if (insertDiagramRefInComment(d.id, d.label)) return
    props.editor.chain().focus().insertDiagramRef(d.id).run()
}

const insertHeadingRef = (id: string) => {
    if (insertSectionRefInComment(id, refFormat.value, sectionRefLabel(id, refFormat.value))) return
    props.editor.chain().focus().insertSectionRef(id, refFormat.value).run()
}

// «Soluzione di…» va sempre nel testo: è l'inizio della soluzione, non un commento a una mossa
const insertSolution = (diagramId: string) => {
    props.editor.chain().focus().insertSolutionRef(diagramId).run()
}

// Abilitato se dopo la mossa attiva (anche in una variante) c'è ancora qualcosa da stampare
const canSplitBlock = computed(() => {
    const tree = treeStore.currentTree
    const nodeId = treeStore.activeNodeId
    return !!tree && !!nodeId && canSplitAt(tree, nodeId)
})
const splitInVariation = computed(() => {
    const tree = treeStore.currentTree
    const nodeId = treeStore.activeNodeId
    return !!tree && !!nodeId &&
        ((tree.depthStart ?? 0) > 0 || !treeStore.isNodeInMainline(tree.rootNodes, nodeId))
})
// Blocco che continua quello attivo e si può riunire a esso
const mergeTarget = computed(() => {
    const tree = treeStore.currentTree
    if (!tree || locked.value) return null
    return findMergeableChild(tree, treeStore.trees, treeIdsInDoc(props.editor.state.doc))
})

// ---------------------------------------------------------------------------
// Colore del testo
// ---------------------------------------------------------------------------
const DEFAULT_TEXT_COLOR = '#171717'

// Il colore salvato può essere "#rrggbb" oppure "rgb(r, g, b)" (quando viene riletto dall'HTML salvato)
const toHex = (color?: string | null) => {
    if (!color) return DEFAULT_TEXT_COLOR
    if (/^#[0-9a-f]{6}$/i.test(color)) return color
    const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(color)
    if (!m) return DEFAULT_TEXT_COLOR
    return '#' + [m[1], m[2], m[3]].map(n => Number(n).toString(16).padStart(2, '0')).join('')
}

const hasTextColor = computed(() => !!props.editor.getAttributes('textStyle').color)
const currentTextColor = computed(() => toHex(props.editor.getAttributes('textStyle').color))
const setTextColor = (value: string) => props.editor.chain().focus().setColor(value).run()
</script>

<style scoped>
.tb-group {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: 2px;
    min-height: 28px;
    padding-right: 6px;
    margin-right: 6px;
    border-right: 1px solid var(--color-neutral-300, #d4d4d4);
}

.tb-group:last-child {
    border-right: 0;
    margin-right: 0;
}
</style>
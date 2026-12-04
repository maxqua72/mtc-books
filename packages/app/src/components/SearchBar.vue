<!-- Barra «Cerca e sostituisci» sopra il foglio: testo cercato, opzioni, ambito, occorrenze; con Ctrl+H anche la sostituzione.
     Con l'ambito «Tutto il libro» sotto la barra c'è l'elenco dei risultati per sezione. La logica è in useBookSearch. -->
<template>
    <div v-if="search.open" class="th-toolbar border-b border-neutral-200 bg-neutral-50 px-2 py-1.5 shrink-0 text-xs no-print"
        role="search" @keydown.esc.stop.prevent="closeSearch">
        <div class="flex items-center gap-1 flex-wrap">
            <button :class="[btn, off]" :aria-expanded="search.replaceMode" v-tooltip="t('search.toggleReplace')" :aria-label="t('search.toggleReplace')"
                @click="search.replaceMode = !search.replaceMode">
                <i class="fa-solid" :class="search.replaceMode ? 'fa-chevron-down' : 'fa-chevron-right'"></i>
            </button>
            <input ref="queryInput" v-model="search.query" type="search" :placeholder="t('search.placeholder')"
                :aria-label="t('search.placeholder')" spellcheck="false" class="field w-56"
                @keydown.enter.prevent="nextMatch($event.shiftKey ? -1 : 1)" />
            <button :class="[btn, search.caseSensitive ? on : off]" :aria-pressed="search.caseSensitive"
                v-tooltip="t('search.caseSensitive')" :aria-label="t('search.caseSensitive')"
                @click="search.caseSensitive = !search.caseSensitive"><span class="font-semibold">Aa</span></button>
            <button :class="[btn, search.wholeWord ? on : off]" :aria-pressed="search.wholeWord"
                v-tooltip="t('search.wholeWord')" :aria-label="t('search.wholeWord')"
                @click="search.wholeWord = !search.wholeWord"><span class="font-semibold underline underline-offset-2">ab</span></button>
            <select v-model="search.scope" :aria-label="t('search.scope')" class="field py-1 cursor-pointer">
                <option value="section">{{ t('search.scopeSection') }}</option>
                <option value="book">{{ t('search.scopeBook') }}</option>
            </select>

            <span class="px-2 tabular-nums text-neutral-500 min-w-[6rem]" aria-live="polite">{{ status }}</span>
            <button :class="[btn, off]" :disabled="!sectionMatches.length" v-tooltip="t('search.prev')"
                :aria-label="t('search.prev')" @click="nextMatch(-1)"><i class="fa-solid fa-arrow-up"></i></button>
            <button :class="[btn, off]" :disabled="!sectionMatches.length" v-tooltip="t('search.next')"
                :aria-label="t('search.next')" @click="nextMatch(1)"><i class="fa-solid fa-arrow-down"></i></button>
            <button :class="[btn, off, 'ml-auto']" v-tooltip="t('search.close')" :aria-label="t('search.close')"
                @click="closeSearch"><i class="fa-solid fa-xmark"></i></button>
        </div>

        <!-- Sostituzione -->
        <div v-if="search.replaceMode" class="flex items-center gap-1 flex-wrap mt-1 pl-8">
            <input v-model="search.replacement" type="text" :placeholder="t('search.replacePlaceholder')"
                :aria-label="t('search.replacePlaceholder')" spellcheck="false" class="field w-56" :disabled="locked"
                @keydown.enter.prevent="replaceCurrent" />
            <template v-if="!locked">
                <button class="act" :disabled="!currentMatch" @click="replaceCurrent">{{ t('search.replace') }}</button>
                <button v-if="search.scope === 'section'" class="act" :disabled="!sectionMatches.length"
                    @click="replaceAllInSection">{{ t('search.replaceAll') }}</button>
                <button v-else class="act" :disabled="!bookGroups.length" @click="confirmBook">{{ t('search.replaceAllBook') }}</button>
            </template>
            <span v-else class="text-neutral-500 px-1">{{ t('search.readOnly') }}</span>
        </div>

        <!-- Risultati nel libro -->
        <div v-if="search.scope === 'book' && search.query && bookGroups.length" :aria-label="t('search.results')"
            class="mt-1.5 max-h-[38vh] overflow-y-auto border border-neutral-200 rounded bg-white">
            <section v-for="g in bookGroups" :key="g.sectionId">
                <h3 class="sticky top-0 bg-neutral-100 px-2 py-1 font-semibold text-neutral-700 flex justify-between gap-2">
                    <span class="truncate">{{ g.title }}</span>
                    <span class="text-neutral-500 font-normal shrink-0">{{ t('search.bookCount', { n: g.matches.length }) }}</span>
                </h3>
                <button v-for="(m, i) in g.matches" :key="i" type="button"
                    class="block w-full text-left px-3 py-1 hover:bg-neutral-100 truncate"
                    :class="{ 'bg-amber-50': g.sectionId === store.activeSectionId && i === search.current }"
                    @click="openResult(g.sectionId, i)">
                    <span v-if="m.kind === 'comment'" class="text-[10px] uppercase tracking-wide text-neutral-400 mr-1">{{ t('search.inComment') }}</span>
                    <span class="text-neutral-500">{{ m.excerpt.before }}</span><mark class="search-result-mark">{{ m.excerpt.match }}</mark><span class="text-neutral-500">{{ m.excerpt.after }}</span>
                </button>
            </section>
        </div>
        <p v-if="tooMany" class="mt-1 text-neutral-500">{{ t('search.tooMany', { n: MAX_MATCHES }) }}</p>
        <p v-if="notSearchable" class="mt-1 text-neutral-500">{{ t('search.notHereHint') }}</p>
    </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useChessBookStore } from '../stores/chessBookStore'
import {
    bookGroups, bookTotals, closeSearch, nextMatch, openResult, replaceAllInBook, replaceAllInSection, replaceCurrent,
    search, sectionMatches, tooMany,
} from '../composables/useBookSearch'
import { MAX_MATCHES } from '../utils/bookSearch'
import { isContentSection } from '../utils/sectionOrder'
import { vTooltip } from '../directives/tooltip'
import { t } from '../i18n'

const store = useChessBookStore()
const locked = computed(() => store.isLocked)
const queryInput = ref<HTMLInputElement | null>(null)

const btn = 'w-7 h-7 rounded text-xs transition flex items-center justify-center shrink-0 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent'
const on = 'bg-black text-white'
const off = 'text-neutral-600 hover:bg-neutral-200'

const currentMatch = computed(() => sectionMatches.value[search.current] ?? null)
const notSearchable = computed(() => search.scope === 'section' && !!search.query && !isContentSection(store.activeSectionInfo?.type))

const status = computed(() => {
    if (!search.query) return ''
    if (notSearchable.value) return t('search.notHere')
    if (search.scope === 'book') {
        const { n } = bookTotals()
        return n ? t('search.bookCount', { n }) : t('search.none')
    }
    const total = sectionMatches.value.length
    return total ? t('search.count', { current: search.current + 1, total }) : t('search.none')
})

const confirmBook = () => {
    const { n, sections } = bookTotals()
    if (n && confirm(t('search.confirmBook', { n, sections }))) void replaceAllInBook()
}

// Ctrl+F / Ctrl+H: cursore nel campo di ricerca, testo selezionato per scriverne subito un altro
watch(() => search.focusSignal, async () => {
    await nextTick()
    queryInput.value?.focus()
    queryInput.value?.select()
}, { immediate: true })
</script>

<style scoped>
.field {
    border: 1px solid #d4d4d4;
    border-radius: 0.375rem;
    padding: 0.25rem 0.5rem;
    background: #fff;
    color: #262626;
}

.field:focus {
    outline: none;
    box-shadow: 0 0 0 1px #737373;
}

.act {
    padding: 0.25rem 0.625rem;
    border-radius: 0.375rem;
    border: 1px solid #d4d4d4;
    background: #fff;
    font-weight: 600;
    color: #404040;
    cursor: pointer;
}

.act:hover:not(:disabled) {
    background: #f5f5f5;
}

.act:disabled {
    opacity: 0.4;
    cursor: not-allowed;
}

.search-result-mark {
    background: #fde68a;
    color: #262626;
    border-radius: 2px;
}
</style>

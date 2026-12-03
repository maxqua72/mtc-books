<!-- Schermata iniziale senza libro aperto: crea un nuovo libro, apri un file, riprendi il lavoro -->
<template>
  <div class="flex-1 flex flex-col items-center justify-center bg-neutral-50 th-main px-4 py-12 select-none">
    <div class="max-w-md w-full text-center space-y-8">
      
      <!-- Logo / Icona Brand -->
      <div class="space-y-3">
        <img :src="logo" alt="MTC Books" class="w-auto h-18 object-contain mx-auto" />
        <h1 class="text-2xl font-black text-neutral-900 tracking-tight uppercase">MTC Books</h1>
        <p class="text-sm text-neutral-500">{{ t('welcome.tagline') }}</p>
      </div>

      <!-- Box delle Azioni Principali -->
      <div class="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm space-y-4">
        <button 
          @click="showCreateModal = true"
          class="w-full py-3 px-4 bg-neutral-950 text-white text-sm font-bold rounded-xl hover:bg-neutral-800 transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
        >
          ➕ {{ t('welcome.create') }}
        </button>

        <div class="relative flex py-2 items-center">
          <div class="flex-grow border-t border-neutral-200"></div>
          <span class="flex-shrink mx-4 text-xs font-mono text-neutral-400 uppercase">{{ t('welcome.or') }}</span>
          <div class="flex-grow border-t border-neutral-200"></div>
        </div>

        <!-- Area di Drop per file .mtcbook -->
        <div 
          @click="triggerFileSelect"
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="handleFileDrop"
          :class="[
            'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2',
            isDragging ? 'border-blue-500 bg-blue-50/50 text-blue-600' : 'border-neutral-200 hover:bg-neutral-50 text-neutral-500'
          ]"
        >
          <span class="text-2xl">📂</span>
          <span class="text-xs font-semibold">{{ t('welcome.drop') }}</span>
          <span class="text-[10px] text-neutral-400">{{ t('welcome.browse') }}</span>
          <input 
            type="file" 
            ref="fileInput" 
            accept=".mtcbook" 
            class="hidden" 
            @change="handleFileSelect" 
          />
        </div>
      </div>

      <!-- Solo web: l'app desktop aggiunge PDF, motore e salvataggio su file -->
      <div v-if="!platform.capabilities.localPdf" class="space-y-2">
        <p class="text-xs text-neutral-500">{{ t('welcome.desktopPitch') }}</p>
        <a :href="DOWNLOAD_URL" target="_blank" rel="noopener noreferrer"
          class="inline-flex items-center gap-2 py-2 px-4 text-xs font-semibold text-neutral-700 bg-white border border-neutral-200 rounded-xl hover:bg-neutral-50 hover:text-neutral-900 transition">
          <i class="fa-solid fa-download"></i> {{ t('welcome.download') }}
        </a>
      </div>

      <button type="button" @click="openManualPage('privacy')" class="block mx-auto text-xs text-neutral-500 underline hover:text-neutral-900 cursor-pointer">{{ t('welcome.privacy') }}</button>
    </div>

    <!-- Modale Semplice di Configurazione Nuovo Libro -->
    <div v-if="showCreateModal" class="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
      <div class="bg-white rounded-2xl border border-neutral-200 w-full max-w-sm p-6 shadow-xl space-y-4">
        <h3 class="text-md font-bold text-neutral-900">{{ t('welcome.newTitle') }}</h3>
        
        <div class="space-y-3 text-left">
          <div>
            <label class="text-xs font-bold text-neutral-500 block mb-1">{{ t('welcome.bookTitle') }}</label>
            <input v-model="form.title" type="text" class="w-full text-sm border border-neutral-200 rounded-lg p-2 focus:outline-neutral-400" :placeholder="t('welcome.titlePlaceholder')" />
          </div>
          <div>
            <label class="text-xs font-bold text-neutral-500 block mb-1">{{ t('welcome.author') }}</label>
            <input v-model="form.author" type="text" class="w-full text-sm border border-neutral-200 rounded-lg p-2 focus:outline-neutral-400" :placeholder="t('welcome.authorPlaceholder')" />
          </div>
        </div>

        <div class="flex gap-2 pt-2">
          <button @click="showCreateModal = false" class="flex-1 py-2 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 rounded-lg transition cursor-pointer">
            {{ t('common.cancel') }}
          </button>
          <button @click="handleCreateBook" class="flex-1 py-2 text-xs font-bold bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition cursor-pointer">
            {{ t('welcome.start') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useChessBookStore } from '../stores/chessBookStore'
import logo from '../assets/mtcbooks-logo.svg'
import { openManualPage } from '../utils/manualPage'
import { startTourIfNew } from '../composables/useOnboardingTour'
import { DOWNLOAD_URL } from '@mtc/shared'
import { platform } from '../platform'
import { t } from '../i18n'

const store = useChessBookStore()
const showCreateModal = ref(false)
const isDragging = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

const form = reactive({
  title: '',
  author: ''
})

const triggerFileSelect = () => fileInput.value?.click()

const processFile = async (file: File) => {
  if (!file.name.endsWith('.mtcbook')) {
    alert(t('welcome.badFile'))
    return
  }
  try {
    const buffer = await file.arrayBuffer()
    await store.loadMtcBook(buffer)
  } catch (e) {
    alert(t('welcome.loadError'))
  }
}

const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files?.[0]) processFile(target.files[0])
}

const handleFileDrop = (e: DragEvent) => {
  isDragging.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file) processFile(file)
}

const handleCreateBook = async () => {
  if (!form.title.trim()) return alert(t('welcome.needTitle'))
  await store.startNewBook(form.title.trim(), form.author.trim() || t('welcome.author'))
  showCreateModal.value = false
  void startTourIfNew()   // primo libro su questo dispositivo: tour dei comandi principali
}

</script>
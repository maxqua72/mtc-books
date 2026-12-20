<template>
  <!-- Sopra la scacchiera: lo sfondo scuro impedisce di muovere altri pezzi finché non si sceglie -->
  <div class="absolute inset-0 z-20 flex items-center justify-center bg-black/45 rounded-sm"
    role="dialog" aria-modal="true" :aria-label="t('promotion.dialog')"
    @click.self="emit('cancel')" @contextmenu.prevent="emit('cancel')">
    <div class="bg-white rounded-lg shadow-xl border border-neutral-200 p-3">
      <div class="text-xs font-semibold text-neutral-600 mb-2 text-center">{{ t('promotion.title') }}</div>
      <div class="flex gap-2">
        <button v-for="o in OPTIONS" :key="o.piece" type="button" v-tooltip.desc="`${t(o.label)} (${o.key})`"
          :aria-label="t(o.label)" @click="emit('choose', o.piece)"
          class="w-16 h-[72px] flex flex-col items-center justify-center rounded-md border border-neutral-300
                 hover:bg-neutral-100 hover:border-neutral-900 transition active:scale-95
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900">
          <!-- Stesse classi della scacchiera: il pezzo è della famiglia scelta nelle impostazioni.
               <piece> non è un tag HTML: con :is la stringa diventa un elemento nativo (niente avviso di componente non risolto) -->
          <span class="cg-wrap cburnett promo-cell">
            <component :is="'piece'" class="promo-piece" :class="[o.role, color]" />
          </span>
          <span class="text-[10px] font-semibold text-neutral-500 leading-none">{{ t(o.label) }}</span>
        </button>
      </div>
      <button type="button" @click="emit('cancel')"
        class="mt-2 w-full text-[11px] font-semibold text-neutral-500 hover:text-neutral-900 underline underline-offset-2">
        {{ t('promotion.cancel') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { vTooltip } from '../../directives/tooltip'
import { t } from '../../i18n'

defineProps<{ color: 'white' | 'black' }>()

const emit = defineEmits<{
  (e: 'choose', piece: 'q' | 'r' | 'b' | 'n'): void
  (e: 'cancel'): void
}>()

const OPTIONS = [
  { piece: 'q', role: 'queen',  key: 'Q', label: 'piece.queen' },
  { piece: 'r', role: 'rook',   key: 'R', label: 'piece.rook' },
  { piece: 'b', role: 'bishop', key: 'B', label: 'piece.bishop' },
  { piece: 'n', role: 'knight', key: 'N', label: 'piece.knight' },
] as const
</script>

<style scoped>
.promo-cell {
  display: block;
  position: relative;
  width: 44px;
  height: 44px;
}
/* Il CSS base di Chessground posiziona i pezzi in assoluto al 12,5%: qui devono riempire la cella */
.promo-piece {
  position: relative !important;
  display: block;
  width: 100% !important;
  height: 100% !important;
  background-size: cover;
  pointer-events: none;
  transform: none !important;
}
</style>
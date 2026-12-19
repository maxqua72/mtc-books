<!-- Un simbolo di annotazione: il disegno di nagGlyphs.ts, oppure il testo per i segni di qualità («!?») -->
<template>
  <svg v-if="glyph" v-bind="nagGlyphAttrs(glyph, label)"><path :d="glyph.d" /></svg>
  <template v-else>{{ text }}</template>
</template>

<script setup lang="ts">
import { nagGlyphAttrs, type NagGlyph } from '../utils/nagGlyphs'

defineProps<{ glyph?: NagGlyph; text: string; label: string }>()
</script>

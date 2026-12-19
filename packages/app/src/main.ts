// Punto d'ingresso dell'app: stili globali, Pinia, tema letto prima del montaggio di App.vue
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import '@fortawesome/fontawesome-free/css/fontawesome.min.css'
import '@fortawesome/fontawesome-free/css/solid.min.css'

import './style.css'
import './assets/styles/theme.css'
import './assets/styles/tooltip.css'
import './assets/styles/tour.css'
import App from './App.vue'
import { useThemeStore } from './stores/themeStore'
import { usePieceStore } from './stores/pieceStore'
import { initLanguages } from './i18n/settings'


const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
// Tema e lingua si leggono da IndexedDB prima del montaggio: così non si vede il passaggio da uno stile o una lingua all'altra
Promise.all([useThemeStore(pinia).init(), usePieceStore(pinia).init(), initLanguages()]).finally(() => app.mount('#app'))

// Tour di benvenuto: mostra i comandi principali, uno alla volta, con il resto della pagina oscurato
import { nextTick } from 'vue'
import type { DriveStep } from 'driver.js'
import { expandAllPanels } from '../utils/panelPreference'
import { getSetting, putSetting } from '../db'
import { capabilities } from '../platform'
import { useChessBookStore } from '../stores/chessBookStore'
import { t, type UiKey } from '../i18n'
import { escapeHtml } from '../utils/html'

const SETTING_ID = 'onboardingTour'
const WAIT_MS = 3000

interface TourStep {
  target: string
  title: UiKey
  description: UiKey   // **testo** diventa grassetto (vedi rich)
  side?: 'top' | 'right' | 'bottom' | 'left'
  onlyLocked?: boolean       // solo con il libro in sola lettura
  onlyIfHidden?: string[]    // solo se almeno uno di questi passi non si può mostrare
}

const canExportPdf = capabilities.localPdf || capabilities.cloudPdf

// Ogni passo indica l'elemento con data-tour="…"; i testi usano le etichette dell'interfaccia
const STEPS: TourStep[] = [
  { target: 'sections', side: 'right', title: 'tour.sections.title', description: 'tour.sections.text' },
  { target: 'lock', side: 'bottom', title: 'tour.lock.title', description: 'tour.lock.text', onlyLocked: true },
  { target: 'styles', side: 'bottom', title: 'tour.styles.title', description: 'tour.styles.text' },
  { target: 'tree-block', side: 'bottom', title: 'tour.tree.title', description: 'tour.tree.text' },
  { target: 'more-tools', side: 'bottom', title: 'tour.more.title', description: 'tour.more.text', onlyIfHidden: ['styles', 'tree-block'] },
  { target: 'board', side: 'left', title: 'tour.board.title', description: 'tour.board.text' },
  { target: 'insert-diagram', side: 'top', title: 'tour.diagram.title', description: 'tour.diagram.text' },
  { target: 'properties', side: 'right', title: 'tour.properties.title', description: 'tour.properties.text' },
  { target: 'file-actions', side: 'bottom', title: 'tour.files.title', description: canExportPdf ? 'tour.files.textPdf' : 'tour.files.textWeb' },
  { target: 'settings', side: 'bottom', title: 'tour.settings.title', description: 'tour.settings.text' },
]

// driver.js mostra la descrizione come HTML: il testo tradotto si protegge e solo **…** diventa grassetto.
// Così anche un pacchetto lingua (che non può contenere markup) può avere il grassetto
const rich = (key: UiKey) => escapeHtml(t(key)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')

// Tagliato da un contenitore che non scorre (la riga compressa della toolbar): l'utente non lo vede.
// Dopo un contenitore che scorre ci si ferma: il tour lo porta in vista da solo.
const clippedAway = (el: HTMLElement, r: DOMRect): boolean => {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(p)
    if (/auto|scroll/.test(overflowX + overflowY)) return false
    if (/hidden|clip/.test(overflowX + overflowY)) {
      const c = p.getBoundingClientRect()
      if (r.bottom <= c.top || r.top >= c.bottom || r.right <= c.left || r.left >= c.right) return true
    }
  }
  return false
}

// Un passo si mostra solo se l'utente può vedere l'elemento: niente pulsanti nascosti, tagliati o coperti
const visibleTarget = (name: string): HTMLElement | null => {
  const el = document.querySelector<HTMLElement>(`[data-tour="${name}"]`)
  if (!el) return null
  const r = el.getBoundingClientRect()
  if (r.width === 0 || r.height === 0 || clippedAway(el, r)) return null
  const x = r.left + r.width / 2
  const y = r.top + Math.min(r.height / 2, 20)
  if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) return el   // fuori vista: si scorre
  const hit = document.elementFromPoint(x, y)
  return hit && (hit === el || el.contains(hit)) ? el : null
}

const visibleSteps = (): DriveStep[] =>
  STEPS.flatMap((s) => {
    if (s.onlyLocked && !useChessBookStore().isLocked) return []
    if (s.onlyIfHidden && s.onlyIfHidden.every((t) => visibleTarget(t))) return []
    const element = visibleTarget(s.target)
    return element ? [{ element, popover: { title: escapeHtml(t(s.title)), description: rich(s.description), side: s.side, align: 'start' as const } }] : []
  })

let running = false

/** Avvia il tour sui comandi visibili ora. Restituisce false se non c'è niente da mostrare (nessun libro aperto). */
export async function startTour(): Promise<boolean> {
  if (running) return true
  // Le colonne ridotte a striscia si riaprono: il tour deve poter indicare sezioni e scacchiera
  if (expandAllPanels()) {
    await nextTick()
    await new Promise((r) => requestAnimationFrame(() => r(null)))
  }
  const steps = visibleSteps()
  if (!steps.length) return false
  running = true

  // La libreria si scarica solo quando serve
  const [{ driver }] = await Promise.all([import('driver.js'), import('driver.js/dist/driver.css')])
  const tour = driver({
    steps,
    popoverClass: 'mtc-tour',
    showProgress: true,
    progressText: t('tour.progress', { current: '{{current}}', total: '{{total}}' }),
    nextBtnText: t('tour.next'),
    prevBtnText: t('tour.prev'),
    doneBtnText: t('tour.done'),
    closeBtnLabel: t('tour.close'),
    overlayOpacity: 0.55,
    stagePadding: 6,
    stageRadius: 8,
    disableActiveInteraction: true,   // durante il tour si guarda: un clic non deve cambiare il libro
    onPopoverRender: (popover, { driver: d }) => {
      if (d.isLastStep()) return
      const skip = document.createElement('button')
      skip.type = 'button'
      skip.className = 'driver-popover-footer-btn mtc-tour-skip'
      skip.textContent = 'Salta'
      skip.addEventListener('click', () => d.destroy())
      popover.footerButtons.prepend(skip)
    },
    onDestroyed: () => { running = false },
  })
  tour.drive()
  return true
}

const seen = async (): Promise<boolean> => {
  try {
    const raw = await getSetting(SETTING_ID)
    return !!raw && typeof raw === 'object' && (raw as { seen?: unknown }).seen === true
  } catch {
    return true   // senza preferenze leggibili meglio non mostrarlo a ogni libro
  }
}

/** Primo libro creato su questo dispositivo: il tour parte da solo, una volta sola. */
export async function startTourIfNew() {
  if (await seen()) return
  const start = Date.now()
  while (!visibleTarget('sections') && Date.now() - start < WAIT_MS) {
    await new Promise((r) => setTimeout(r, 100))
  }
  // Si segna subito: chiuso o interrotto, il tour non riparte da solo
  if (await startTour()) {
    try { await putSetting(SETTING_ID, { version: 1, seen: true }) } catch (e) { console.error('[tour] Impossibile salvare le impostazioni:', e) }
  }
}

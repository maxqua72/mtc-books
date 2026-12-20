import { defineConfig, type DefaultTheme } from 'vitepress'

// Il manuale si genera dentro la build dell'app: web e installer lo includono da soli.
// Due lingue: italiano nella radice (/manual/…), inglese in /manual/en/… con gli stessi nomi di pagina,
// così l'app apre la pagina giusta aggiungendo solo «en/» (utils/manualPage.ts, menu Aiuto del desktop).

const itSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Per iniziare',
    items: [
      { text: 'Introduzione', link: '/' },
      { text: 'Installazione', link: '/installazione' },
      { text: 'Primi passi', link: '/primi-passi' },
    ],
  },
  {
    text: 'Il libro',
    items: [
      { text: 'Struttura e proprietà', link: '/struttura-libro' },
      { text: 'Scrivere il testo', link: '/scrittura' },
      { text: 'Tabelle', link: '/tabelle' },
      { text: 'Riquadri di testo', link: '/riquadri' },
      { text: 'Copertina', link: '/copertina' },
    ],
  },
  {
    text: 'Scacchi',
    items: [
      { text: 'Scacchiera e console', link: '/scacchiera' },
      { text: 'Alberi di mosse', link: '/alberi-mosse' },
      { text: 'Diagrammi', link: '/diagrammi' },
      { text: 'Riferimenti ed esercizi', link: '/riferimenti' },
      { text: 'Importare un PGN', link: '/import-pgn' },
      { text: 'Motore di analisi', link: '/motore' },
    ],
  },
  {
    text: 'File e stampa',
    items: [
      { text: 'Salvare e aprire', link: '/salvataggio' },
      { text: 'Esportare in PDF', link: '/esportazione-pdf' },
      { text: 'Esportare in PGN', link: '/esportazione-pgn' },
    ],
  },
  {
    text: 'Riferimento',
    items: [
      { text: 'Impostazioni', link: '/impostazioni' },
      { text: 'Scorciatoie da tastiera', link: '/scorciatoie' },
      { text: 'Problemi frequenti', link: '/problemi' },
      { text: 'Glossario', link: '/glossario' },
      { text: 'Privacy', link: '/privacy' },
    ],
  },
]

const enSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Getting started',
    items: [
      { text: 'Introduction', link: '/en/' },
      { text: 'Installation', link: '/en/installazione' },
      { text: 'Getting started', link: '/en/primi-passi' },
    ],
  },
  {
    text: 'The book',
    items: [
      { text: 'Structure and properties', link: '/en/struttura-libro' },
      { text: 'Writing the text', link: '/en/scrittura' },
      { text: 'Tables', link: '/en/tabelle' },
      { text: 'Text boxes', link: '/en/riquadri' },
      { text: 'Cover', link: '/en/copertina' },
    ],
  },
  {
    text: 'Chess',
    items: [
      { text: 'Board and console', link: '/en/scacchiera' },
      { text: 'Moves trees', link: '/en/alberi-mosse' },
      { text: 'Diagrams', link: '/en/diagrammi' },
      { text: 'References and exercises', link: '/en/riferimenti' },
      { text: 'Importing a PGN', link: '/en/import-pgn' },
      { text: 'Analysis engine', link: '/en/motore' },
    ],
  },
  {
    text: 'Files and printing',
    items: [
      { text: 'Saving and opening', link: '/en/salvataggio' },
      { text: 'Exporting to PDF', link: '/en/esportazione-pdf' },
      { text: 'Exporting to PGN', link: '/en/esportazione-pgn' },
    ],
  },
  {
    text: 'Reference',
    items: [
      { text: 'Settings', link: '/en/impostazioni' },
      { text: 'Keyboard shortcuts', link: '/en/scorciatoie' },
      { text: 'Troubleshooting', link: '/en/problemi' },
      { text: 'Glossary', link: '/en/glossario' },
      { text: 'Privacy', link: '/en/privacy' },
    ],
  },
]

export default defineConfig({
  base: '/manual/',
  outDir: '../app/dist/manual',
  metaChunk: true, // meno script inline: l'app ha una CSP rigida (vedi desktop/src/main/csp.ts)
  locales: {
    root: {
      label: 'Italiano',
      lang: 'it-IT',
      title: 'Manuale di MTC Books',
      description: 'Guida all’uso di MTC Books',
      themeConfig: {
        sidebar: itSidebar,
        outline: { level: [2, 3], label: 'In questa pagina' },
        docFooter: { prev: 'Pagina precedente', next: 'Pagina successiva' },
        sidebarMenuLabel: 'Menu',
        returnToTopLabel: 'Torna su',
        langMenuLabel: 'Cambia lingua',
        darkModeSwitchLabel: 'Aspetto',
        lightModeSwitchTitle: 'Passa al tema chiaro',
        darkModeSwitchTitle: 'Passa al tema scuro',
        notFound: {
          title: 'Pagina non trovata',
          quote: 'Questa pagina non esiste nel manuale.',
          linkLabel: 'Torna all’introduzione',
          linkText: 'Torna all’introduzione',
        },
      },
    },
    en: {
      label: 'English',
      lang: 'en-GB',
      link: '/en/',
      title: 'MTC Books manual',
      description: 'How to use MTC Books',
      themeConfig: {
        sidebar: enSidebar,
        outline: { level: [2, 3], label: 'On this page' },
      },
    },
  },
  themeConfig: {
    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: { buttonText: 'Cerca', buttonAriaLabel: 'Cerca nel manuale' },
              modal: {
                displayDetails: 'Mostra i dettagli',
                resetButtonTitle: 'Cancella la ricerca',
                backButtonTitle: 'Chiudi la ricerca',
                noResultsText: 'Nessun risultato per',
                footer: {
                  selectText: 'apri',
                  navigateText: 'spostati',
                  closeText: 'chiudi',
                },
              },
            },
          },
        },
      },
    },
  },
})

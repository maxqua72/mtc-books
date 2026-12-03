// Tipi globali: versione dell'app iniettata da Vite e ponte del desktop (window.mtcDesktop)
declare const __APP_VERSION__: string

interface Window {
  mtcDesktop?: import('@mtc/shared').DesktopBridge
}
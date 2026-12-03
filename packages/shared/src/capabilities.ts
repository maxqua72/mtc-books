// Capacità della piattaforma corrente: l'interfaccia mostra solo le funzioni disponibili
export interface PlatformCapabilities {
  cloudPdf: boolean     // PDF via servizio HTTP
  localPdf: boolean     // PDF locale (desktop)
  nativeFiles: boolean  // dialoghi e salvataggio su disco (desktop)
  engine: boolean       // motore UCI (desktop)
  multiTabLock: boolean // controllo "già aperto in un'altra scheda"
  spellcheckLanguages: boolean // lingue del controllo ortografico scelte nell'app (nel web le decide il browser)
}
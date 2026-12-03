# @mtc/app

L'editor di MTC Books: Vue 3, Pinia e Tiptap. È la stessa applicazione nel browser e dentro l'app desktop;
le differenze passano da `src/platform`.

## Comandi

| Comando | Effetto |
|---|---|
| `pnpm --filter @mtc/app dev` | Server di sviluppo Vite (dalla radice: `pnpm dev:app`, con il manuale) |
| `pnpm --filter @mtc/app build` | Build in `dist/`, compreso il manuale in `dist/manual` |
| `pnpm --filter @mtc/app typecheck` | Controllo dei tipi (`vue-tsc`) |
| `pnpm --filter @mtc/app test` | Test in `tests/*.test.ts` (`node:test` con `tsx`) |

## Dove guardare

| Cartella | Contenuto |
|---|---|
| `src/stores/chessBookStore.ts`, `src/stores/book/` | Il libro: sezioni, sezione attiva, numerazione, lettura e scrittura del `.mtcbook` |
| `src/stores/chessTreeStore.ts` | Alberi di mosse della sezione aperta |
| `src/extensions/` | Nodi e plugin dell'editor Tiptap |
| `src/components/` | Interfaccia |
| `src/composables/` | Editor, esportazione PDF, import PGN, salvataggio |
| `src/utils/` | Funzioni pure, con i test |
| `src/platform/` | Web e desktop |
| `src/assets/styles/` | `book-typography.css` (editor e PDF), `pdf-print.css` (solo PDF) |

Panoramica completa: [docs/architettura.md](../../docs/architettura.md). Formato del file:
[docs/formato-mtcbook.md](../../docs/formato-mtcbook.md).

Regole di dipendenza: niente Node, Electron, Playwright, Express, `@mtc/pdf-core` o `@mtc/server`
(controllo con `pnpm check:boundaries`).

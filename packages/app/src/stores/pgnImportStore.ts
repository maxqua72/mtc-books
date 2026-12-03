// Store dell'import PGN: partite scelte, destinazione e richiesta di inserimento per l'editor
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useChessTreeStore, type ChessTree } from './chessTreeStore'
import {
  buildTreeFromGame, buildBranch, mergeNodes, nodeLabel,
  type PgnGameInfo, type PgnDiagramMarks
} from '../utils/pgnImport'
import { samePosition } from '../utils/fen'
import { splitForDiagrams, type InsertItem } from '../utils/pgnDiagrams'
import { shouldShowHeaderByDefault } from '../utils/pgnHeader'
import { t } from '../i18n'

export type PgnPlacement = 'after-active' | 'cursor' | 'end'
export type PgnImportMode = 'new-tree' | 'into-active'

// Funzioni fornite da useTreePlacement, che conosce l'editor
export interface PlacementApi {
  resolve: (placement: PgnPlacement) => number | null
  describe: (placement: PgnPlacement) => string
}

// Richiesta per l'editor: inserire dei blocchi in `pos` (null = in fondo), oppure solo mostrarli
export interface TreeInsertRequest {
  treeIds: string[]
  /** Blocchi e diagrammi da inserire in quest'ordine (diagrammi indicati nel PGN); assente = solo treeIds */
  items?: InsertItem[]
  insert: boolean
  pos: number | null
  seq: number
}

export interface ImportOutcome { ok: boolean; message: string }

// Tetto di mosse complessive per importazione (accanto a MAX_NODES per singola partita)
const MAX_TOTAL_NODES = 60000

export const usePgnImportStore = defineStore('pgnImport', () => {
  const treeStore = useChessTreeStore()

  const isOpen = ref(false)                       // il pannello di importazione è aperto
  const mode = ref<PgnImportMode>('new-tree')
  const placement = ref<PgnPlacement>('after-active')
  const createDiagrams = ref(true)                // diagrammi indicati nel PGN ([#], simbolo 201)
  const selectionTick = ref(0)                    // cambia quando il cursore si sposta nell'editor

  const request = ref<TreeInsertRequest | null>(null)
  let seq = 0

  let placementApi: PlacementApi | null = null
  const registerPlacementApi = (api: PlacementApi | null) => { placementApi = api }
  const canPlace = (p: PgnPlacement) => !!placementApi && placementApi.resolve(p) !== null
  const describePlacement = (p: PgnPlacement) => placementApi?.describe(p) ?? ''
  const touchSelection = () => { selectionTick.value++ }

  // Cartellino mostrato sull'albero di destinazione, nel documento
  const targetBadge = computed(() => {
    if (!isOpen.value) return null
    const tree = treeStore.currentTree
    if (!tree) return null

    if (mode.value === 'into-active') {
      const node = treeStore.currentNode
      return {
        treeId: tree.id,
        text: tree.rootNodes.length === 0
          ? t('pgnImport.badge.content')
          : node
            ? t('pgnImport.badge.after', { move: nodeLabel(node) })
            : t('pgnImport.badge.start')
      }
    }
    if (placement.value === 'after-active') {
      return { treeId: tree.id, text: t('pgnImport.badge.newTrees') }
    }
    return null
  })

  /**
   * Aggiunge alberi nuovi al documento. La posizione di inserimento va risolta PRIMA di attivare
   * il primo albero, altrimenti "dopo l'albero attivo" punterebbe al blocco che non esiste ancora.
   * Il primo albero diventa attivo, con la scacchiera sulla sua posizione iniziale.
   */
  function addTrees(trees: ChessTree[], where: PgnPlacement, arrange?: () => InsertItem[]) {
    if (trees.length === 0) return
    const pos = placementApi ? placementApi.resolve(where) : null
    treeStore.trees.push(...trees)
    // Le divisioni per i diagrammi si fanno sugli alberi già nello store, prima di entrare nel documento
    const items = arrange?.()
    treeStore.activateTree(trees[0].id)
    request.value = { treeIds: trees.map(t => t.id), items, insert: true, pos, seq: ++seq }
  }

  const fail = (message: string): ImportOutcome => ({ ok: false, message })

  function importAsNewTrees(games: PgnGameInfo[], ignoredEmpty: number): ImportOutcome {
    const trees: ChessTree[] = []
    const marksByTree = new Map<string, PgnDiagramMarks>()
    const skipped: string[] = []
    let total = 0

    for (const g of games) {
      const label = t('pgnImport.game', { n: g.index + 1 })
      if (g.problem) { skipped.push(`${label}: ${g.problem}`); continue }
      if (total >= MAX_TOTAL_NODES) { skipped.push(t('pgnImport.limit', { label })); continue }
      const { tree, stats, marks } = buildTreeFromGame(g)
      if (stats.moves === 0) { skipped.push(t('pgnImport.noValid', { label })); continue }
      total += stats.moves
      trees.push(tree)
      if (stats.diagrams > 0) marksByTree.set(tree.id, marks)
    }
    if (ignoredEmpty > 0) skipped.push(t('pgnImport.empty', { n: ignoredEmpty }))

    if (trees.length === 0) return fail(t('pgnImport.noneCreated', { details: skipped.join('; ') }))

    let diagrams = 0
    let unplaced = 0
    const withDiagrams = createDiagrams.value && marksByTree.size > 0
    addTrees(trees, placement.value, withDiagrams ? () => trees.flatMap(tree => {
      const marks = marksByTree.get(tree.id)
      if (!marks) return [{ kind: 'tree' as const, id: tree.id }]
      const { items, skipped: lost } = splitForDiagrams(treeStore, tree, marks)
      diagrams += items.filter(it => it.kind === 'diagram').length
      unplaced += lost
      return items
    }) : undefined)

    const head = trees.length === 1
      ? t('pgnImport.created', { title: trees[0].title })
      : t('pgnImport.importedMany', { trees: trees.length, games: games.length + ignoredEmpty })
    const withDiagramsText = diagrams ? t('pgnImport.diagrams', { n: diagrams }) : ''
    const unplacedText = unplaced ? t('pgnImport.unplaced', { n: unplaced }) : ''
    const tail = skipped.length
      ? t('pgnImport.skipped', { list: skipped.slice(0, 3).join('; '), more: skipped.length > 3 ? t('pgnImport.skippedMore', { n: skipped.length - 3 }) : '' })
      : ''
    return { ok: true, message: head + withDiagramsText + unplacedText + tail }
  }

  function importIntoActive(game: PgnGameInfo): ImportOutcome {
    const tree = treeStore.currentTree
    if (!tree) return fail(t('pgnImport.noActive'))

    const empty = tree.rootNodes.length === 0
    const parent = empty ? null : treeStore.currentNode
    const targetFen = empty ? game.startFen : (parent ? parent.fen : tree.startingFen)

    if (!empty && !samePosition(game.startFen, targetFen)) {
      return fail(t('pgnForm.startMismatch'))
    }

    // Si costruisce tutto prima di toccare l'albero: l'aggancio è atomico
    const { nodes, stats } = buildBranch(targetFen, parent ? parent.id : null, game)
    if (stats.moves === 0) return fail(t('pgnImport.noValidMoves'))
    if (stats.warnings.length > 0) return fail(t('pgnImport.cancelled', { reason: stats.warnings[0] }))

    if (empty) {
      if (treeStore.setBoardFen(targetFen) !== 'ok') return fail(t('pgnImport.badStart'))
      if (!tree.header && Object.keys(game.header).length) {
        tree.header = { ...game.header }
        tree.showHeader = shouldShowHeaderByDefault(game.header)
      }
    }

    const siblings = parent ? parent.children : tree.rootNodes
    const added = mergeNodes(siblings, nodes)
    request.value = { treeIds: [tree.id], insert: false, pos: null, seq: ++seq }

    return {
      ok: true,
      message: t('pgnImport.added', { n: added, title: tree.title, variations: stats.variations, comments: stats.comments })
    }
  }

  function runImport(games: PgnGameInfo[], ignoredEmpty = 0): ImportOutcome {
    const valid = games.filter(g => !g.problem)
    if (valid.length === 0) return fail(games[0]?.problem ?? t('pgnImport.noGames'))

    if (mode.value === 'new-tree') return importAsNewTrees(games, ignoredEmpty)
    if (valid.length !== 1) return fail(t('pgnForm.multiNewOnly'))
    return importIntoActive(valid[0])
  }

  return {
    isOpen, mode, placement, createDiagrams, selectionTick, request, targetBadge,
    registerPlacementApi, canPlace, describePlacement, touchSelection, addTrees, runImport
  }
})

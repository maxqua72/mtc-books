// Mosse dettate a voce («cavallo Firenze tre», «knight foxtrot three») → notazione algebrica inglese («Nf3»).
// Modulo puro: niente Vue, TipTap o DOM. Riceve una stringa, restituisce le sostituzioni con gli indici.
// Le parole dipendono dalla lingua del libro: italiano e inglese hanno ciascuno il proprio vocabolario.

// ---------------------------------------------------------------------------
// Vocabolario (tutto minuscolo: le maiuscole non contano)
// ---------------------------------------------------------------------------

/** Le parole di una lingua per dettare le mosse */
export interface DictationVocabulary {
  /** Colonne: alfabeto telefonico */
  files: Record<string, string>
  /** Traverse: cifre o parole */
  ranks: Record<string, string>
  /** Pezzi (il pedone non ha lettera) */
  pieces: Record<string, string>
  /** Parola facoltativa davanti a una mossa di pedone */
  pawnWord: string
  /** Parole facoltative fra il pezzo e la casa («knight to f3») */
  toWords: string[]
  captureWords: string[]
  /** Sequenze di parole → simbolo (si prova sempre la più lunga) */
  checkWords: [string[], string][]
  promotionWords: string[][]
  /**
   * Arrocchi: varianti esplicite osservate nella dettatura (niente distanza di edit,
   * per non convertire frasi normali). Una parola di arrocco + un lato.
   */
  castleWords: string[][]
  castleSides: Record<string, string>
  /**
   * Parole che la dettatura fonde con la «a» di «a rocco»: «e a rocco lungo» → «EA Rocco lungo».
   * Valgono solo davanti a «rocco» + lato; la parola iniziale («e») resta nel testo.
   */
  castleLeads: Record<string, string>
  /** Arrocchi scritti come sequenze complete (parole fuse o in un altro ordine) */
  castleFused: [string[], string][]
  /** Numeri di mossa in parole */
  moveNumbers: Record<string, number>
}

/** Cifre 1–8 come traverse, comuni a tutte le lingue */
const DIGITS: Record<string, string> = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => [String(n), String(n)]))

/** Numeri di mossa da 1 a 99: cifre più le parole date da `word` */
const moveNumbers = (word: (n: number) => string[]): Record<string, number> => {
  const out: Record<string, number> = {}
  for (let n = 1; n < 100; n++) {
    out[String(n)] = n
    for (const w of word(n)) out[w] = n
  }
  return out
}

const IT_UNITS = ['', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove',
  'dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove']
const IT_TENS = ['', '', 'venti', 'trenta', 'quaranta', 'cinquanta', 'sessanta', 'settanta', 'ottanta', 'novanta']

/** Italiano: alfabeto telefonico con le città */
export const IT_VOCABULARY: DictationVocabulary = {
  files: {
    ancona: 'a', bologna: 'b', como: 'c', domodossola: 'd',
    empoli: 'e', firenze: 'f', genova: 'g', hotel: 'h',
  },
  ranks: { ...DIGITS, uno: '1', un: '1', due: '2', tre: '3', quattro: '4', cinque: '5', sei: '6', sette: '7', otto: '8' },
  pieces: { re: 'K', donna: 'Q', regina: 'Q', torre: 'R', alfiere: 'B', alfieri: 'B', cavallo: 'N', cavalli: 'N' },
  pawnWord: 'pedone',
  toWords: [],
  captureWords: ['prende', 'per', 'cattura', 'mangia'],
  checkWords: [
    [['scacco', 'matto'], '#'],
    [['matto'], '#'],
    [['scacco'], '+'],
  ],
  promotionWords: [
    ['promuove', 'a'], ['promuove', 'in'], ['promozione', 'a'], ['promozione', 'in'],
    ['promuove'], ['uguale'],
  ],
  castleWords: [['arrocco'], ['arroco'], ['arocco'], ['a', 'rocco'], ['a', 'roco'], ['rocco']],
  castleSides: {
    corto: 'O-O', corta: 'O-O', cotto: 'O-O', cotta: 'O-O',
    lungo: 'O-O-O', lunga: 'O-O-O', longo: 'O-O-O', longa: 'O-O-O',
  },
  castleLeads: { ea: 'e' },
  // «a Roccolgo»: la dettatura fonde le parole
  castleFused: [
    [['roccolgo'], 'O-O-O'], [['a', 'roccolgo'], 'O-O-O'], [['arroccolungo'], 'O-O-O'], [['arrocolungo'], 'O-O-O'],
    [['roccocorto'], 'O-O'], [['a', 'roccocorto'], 'O-O'], [['arroccocorto'], 'O-O'], [['roccocotto'], 'O-O'],
  ],
  moveNumbers: moveNumbers((n) => {
    if (n < 20) return [IT_UNITS[n]]
    const ten = IT_TENS[Math.floor(n / 10)]
    const unit = IT_UNITS[n % 10]
    // ventuno, ventotto: la vocale finale della decina cade davanti a «uno» e «otto»
    const word = unit === 'uno' || unit === 'otto' ? ten.slice(0, -1) + unit : ten + unit
    // la dettatura scrive talvolta «tre» finale con l'accento: ventitré
    return unit === 'tre' ? [word, ten + 'tré'] : [word]
  }),
}

const EN_UNITS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
const EN_SIDES: [string[], string][] = [
  [['kingside'], 'O-O'], [['king', 'side'], 'O-O'], [['king-side'], 'O-O'], [['short'], 'O-O'],
  [['queenside'], 'O-O-O'], [['queen', 'side'], 'O-O-O'], [['queen-side'], 'O-O-O'], [['long'], 'O-O-O'],
]
const EN_CASTLE = ['castles', 'castle', 'castling']

/** Inglese: alfabeto NATO */
export const EN_VOCABULARY: DictationVocabulary = {
  files: {
    alpha: 'a', alfa: 'a', bravo: 'b', charlie: 'c', delta: 'd',
    echo: 'e', foxtrot: 'f', golf: 'g', hotel: 'h',
  },
  ranks: { ...DIGITS, one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8' },
  // «night»: la dettatura scrive spesso così «knight»
  pieces: { king: 'K', queen: 'Q', rook: 'R', bishop: 'B', knight: 'N', night: 'N' },
  pawnWord: 'pawn',
  toWords: ['to'],
  captureWords: ['takes', 'take', 'captures', 'x'],
  checkWords: [
    [['check', 'mate'], '#'],
    [['checkmate'], '#'],
    [['mate'], '#'],
    [['check'], '+'],
  ],
  promotionWords: [['promotes', 'to'], ['promotes', 'into'], ['promoting', 'to'], ['promotes'], ['equals']],
  castleWords: [],
  castleSides: {},
  castleLeads: {},
  // «castles kingside», «castles king side», «short castles»: tutte le combinazioni
  castleFused: EN_CASTLE.flatMap((c) => EN_SIDES.flatMap(([side, san]): [string[], string][] => [
    [[c, ...side], san],
    [[...side, c], san],
  ])),
  moveNumbers: moveNumbers((n) => {
    if (n < 20) return [EN_UNITS[n]]
    const ten = EN_TENS[Math.floor(n / 10)]
    const unit = EN_UNITS[n % 10]
    return unit ? [`${ten}-${unit}`, ten + unit] : [ten]
  }),
}

/** Vocabolario per la lingua del libro: italiano oppure inglese (anche per le lingue dei pacchetti) */
export const dictationVocabulary = (language: string): DictationVocabulary =>
  language === 'it' ? IT_VOCABULARY : EN_VOCABULARY

/** Punteggiatura staccata che si attacca alla mossa convertita («e5 .» → «e5.»); non ! e ?, segni di valutazione */
const DETACHED_PUNCT = /^\s+([.,;:])(?!\p{P})/u

// ---------------------------------------------------------------------------
// Tipi
// ---------------------------------------------------------------------------

export interface DictatedReplacement {
  start: number
  end: number
  original: string
  replacement: string
}

interface Token {
  word: string | null   // nucleo minuscolo senza punteggiatura ai bordi; null = barriera
  start: number          // inizio del nucleo nel testo
  end: number            // fine del nucleo nel testo
}

interface Hit {
  next: number
  san: string
  lead?: string   // parola che resta davanti alla mossa («e» di «EA Rocco lungo»)
}

// ---------------------------------------------------------------------------
// Tokenizzazione
// ---------------------------------------------------------------------------

const OBJECT_CHAR = '￼'   // nodo inline (riferimento a diagramma, a capo): nessuna mossa lo attraversa
const EDGE_PUNCT = /^[\p{P}\p{S}]*(.*?)[\p{P}\p{S}]*$/u

function tokenize(text: string): Token[] {
  const out: Token[] = []
  for (const m of text.matchAll(/\S+/g)) {
    const raw = m[0]
    if (raw.includes(OBJECT_CHAR)) { out.push({ word: null, start: m.index, end: m.index + raw.length }); continue }
    const core = EDGE_PUNCT.exec(raw)![1]
    if (!core) continue          // sola punteggiatura («–», «,»): dentro una sequenza sparisce
    const start = m.index + raw.indexOf(core)
    out.push({ word: core.toLowerCase(), start, end: start + core.length })
  }
  return out
}

/** Voce del vocabolario solo se è propria: «constructor» o «tostring» non sono parole del vocabolario */
const own = <T>(rec: Record<string, T>, w: string): T | undefined => (Object.hasOwn(rec, w) ? rec[w] : undefined)

// ---------------------------------------------------------------------------
// Grammatica
// ---------------------------------------------------------------------------

function parser(toks: Token[], v: DictationVocabulary) {
  const word = (i: number) => (i < toks.length ? toks[i].word : null)

  /** La sequenza più lunga (fra quelle date) che parte da i; restituisce l'indice successivo */
  const seq = (i: number, options: string[][]): number | null => {
    let best: number | null = null
    for (const words of options) {
      if (words.every((w, k) => word(i + k) === w) && (best === null || i + words.length > best)) best = i + words.length
    }
    return best
  }

  const file = (i: number, allowLetter: boolean): string | null => {
    const w = word(i)
    if (w === null) return null
    const f = own(v.files, w)
    if (f) return f
    return allowLetter && /^[a-h]$/.test(w) ? w : null
  }
  const rank = (i: number): string | null => { const w = word(i); return w !== null ? own(v.ranks, w) ?? null : null }
  const capture = (i: number): number | null => { const w = word(i); return w !== null && v.captureWords.includes(w) ? i + 1 : null }

  const square = (i: number, allowLetter = false): Hit | null => {
    const f = file(i, allowLetter)
    const r = f ? rank(i + 1) : null
    return f && r ? { next: i + 2, san: f + r } : null
  }

  const longest = (hits: (Hit | null)[]): Hit | null =>
    hits.reduce<Hit | null>((best, h) => (h && (!best || h.next > best.next) ? h : best), null)

  // pezzo (colonna | traversa)? (cattura | «to»)? casa — la lettera semplice vale solo subito dopo il pezzo (RR-11)
  const pieceMove = (i: number): Hit | null => {
    const w = word(i)
    const p = w !== null ? own(v.pieces, w) : undefined
    if (!p) return null
    const j = i + 1
    const target = (k: number, prefix: string, allowLetter: boolean): Hit | null => {
      const c = capture(k)
      // «knight to f3»: la parola facoltativa «to» sta solo dove non c'è la cattura
      const w = word(k)
      const to = c === null && w !== null && v.toWords.includes(w) ? k + 1 : null
      const sq = square(c ?? to ?? k, allowLetter && c === null)
      return sq ? { next: sq.next, san: p + prefix + (c !== null ? 'x' : '') + sq.san } : null
    }
    const df = file(j, true)
    const dr = rank(j)
    return longest([
      target(j, '', true),
      df ? target(j + 1, df, false) : null,
      dr ? target(j + 1, dr, false) : null,
    ])
  }

  // pedone? (colonna cattura casa | casa) (promozione pezzo)?
  const pawnMove = (i: number): Hit | null => {
    const j = word(i) === v.pawnWord ? i + 1 : i
    const f = file(j, false)
    const c = f ? capture(j + 1) : null
    const cap = c !== null ? square(c) : null
    const base = cap ? { next: cap.next, san: `${f}x${cap.san}` } : square(j)
    if (!base) return null
    const lastRank = base.san.slice(-1)
    const pr = lastRank === '1' || lastRank === '8' ? seq(base.next, v.promotionWords) : null
    const pw = pr !== null ? word(pr) : null
    const piece = pw !== null ? own(v.pieces, pw) : undefined
    if (pr !== null && piece && piece !== 'K') return { next: pr + 1, san: `${base.san}=${piece}` }
    return base
  }

  const castle = (i: number): Hit | null => {
    const j = seq(i, v.castleWords)
    const side = j !== null ? word(j) : null
    const san = side !== null ? own(v.castleSides, side) : undefined
    const split = j !== null && san ? { next: j + 1, san } : null
    const fused = v.castleFused.map(([words, s]) => {
      const k = seq(i, [words])
      return k !== null ? { next: k, san: s } : null
    })
    return longest([split, ...fused, castleWithLead(i)])
  }

  // «EA Rocco lungo»: la «e» resta, «a Rocco lungo» diventa l'arrocco
  const castleWithLead = (i: number): Hit | null => {
    const w = word(i)
    const lead = w !== null ? own(v.castleLeads, w) : undefined
    if (!lead || word(i + 1) !== 'rocco') return null
    const side = word(i + 2)
    const san = side !== null ? own(v.castleSides, side) : undefined
    return san ? { next: i + 3, san, lead } : null
  }

  const move = (i: number): Hit | null => {
    const m = castle(i) ?? pieceMove(i) ?? pawnMove(i)
    if (!m) return null
    for (const [words, sign] of v.checkWords) {
      const k = seq(m.next, [words])
      if (k !== null) return { next: k, san: m.san + sign }
    }
    return m
  }

  // numero? mossa — il numero resta invariato se non lo segue una mossa (RR-8)
  const numberedMove = (i: number): Hit | null => {
    const w = word(i)
    const n = w !== null ? own(v.moveNumbers, w) : undefined
    if (n !== undefined) {
      const m = move(i + 1)
      if (m && !m.lead) return { next: m.next, san: `${n}. ${m.san}` }
    }
    return move(i)
  }

  return { numberedMove }
}

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------

/** Sostituzioni proposte, in ordine di posizione, una per mossa (con il suo numero) */
export function findDictatedMoves(text: string, language = 'it'): DictatedReplacement[] {
  const toks = tokenize(text)
  const { numberedMove } = parser(toks, dictationVocabulary(language))
  const out: DictatedReplacement[] = []
  let i = 0
  while (i < toks.length) {
    const hit = numberedMove(i)
    if (!hit) { i++; continue }
    const start = toks[i].start
    let end = toks[hit.next - 1].end
    let replacement = hit.san
    if (hit.lead) {
      // Maiuscola solo a inizio frase, come l'ha scritta la dettatura; altrimenti la congiunzione è minuscola
      const sentenceStart = /(^|[.!?]\s*)$/.test(text.slice(0, start))
      const lead = sentenceStart && text[start] === text[start].toUpperCase() ? hit.lead.toUpperCase() : hit.lead
      replacement = `${lead} ${replacement}`
    }
    const punct = DETACHED_PUNCT.exec(text.slice(end))
    if (punct) { end += punct[0].length; replacement += punct[1] }
    out.push({ start, end, original: text.slice(start, end), replacement })
    i = hit.next
  }
  return out
}

/** Applica le sostituzioni (dall'ultima alla prima) */
export function applyDictatedMoves(text: string, replacements: DictatedReplacement[]): string {
  let out = text
  for (const r of [...replacements].sort((a, b) => b.start - a.start)) {
    out = out.slice(0, r.start) + r.replacement + out.slice(r.end)
  }
  return out
}

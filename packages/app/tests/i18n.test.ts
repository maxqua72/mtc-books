// Test delle traduzioni: segnaposto, plurali, ricaduta sull'inglese, testi del libro nella lingua del libro,
// validazione dei pacchetti lingua importati dall'utente
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { EN, IT, format, lookup, packTemplate, validatePack, PACK_MAX_TEXT } from '@mtc/shared'
import { bookLanguage, bt, btIn, languagePacks, t, uiLanguage } from '../src/i18n'

const reset = () => { uiLanguage.value = 'it'; bookLanguage.value = 'it'; languagePacks.value = [] }

test('segnaposto: sostituiti, quelli senza parametro restano', () => {
  assert.equal(format('Capitolo {n} di {tot}', { n: 2 }), 'Capitolo 2 di {tot}')
})

test('plurali secondo la lingua', () => {
  reset()
  assert.equal(t('table.rows', { n: 1 }), '1 riga')
  assert.equal(t('table.rows', { n: 3 }), '3 righe')
  uiLanguage.value = 'en'
  assert.equal(t('table.rows', { n: 1 }), '1 row')
  assert.equal(t('table.rows', { n: 0 }), '0 rows')
  reset()
})

test('chiave assente ovunque: si vede la chiave', () => {
  assert.equal(lookup([IT.ui, EN.ui], 'it', 'non.esiste'), 'non.esiste')
})

test('interfaccia e libro hanno lingue separate', () => {
  reset()
  uiLanguage.value = 'en'
  assert.equal(t('save.work'), 'Save Work')
  assert.equal(bt('book.section.chapter', { n: 1 }), 'Capitolo 1')
  bookLanguage.value = 'en'
  uiLanguage.value = 'it'
  assert.equal(t('save.work'), 'Salva Lavoro')
  assert.equal(bt('book.section.chapter', { n: 1 }), 'Chapter 1')
  assert.equal(btIn('it', 'book.untitled'), 'Senza titolo')
  reset()
})

test('pacchetto: testi tradotti, mancanti in inglese', () => {
  reset()
  const { catalog, errors, missing } = validatePack(
    { meta: { code: 'de', name: 'Deutsch', version: 1 }, ui: { 'save.work': 'Arbeit speichern' }, book: { 'book.section.chapter': 'Kapitel {n}' } },
    IT,
  )
  assert.deepEqual(errors, [])
  assert.ok(catalog)
  assert.equal(missing, Object.keys(IT.ui).length + Object.keys(IT.book).length - 2)
  languagePacks.value = [catalog]
  uiLanguage.value = 'de'
  bookLanguage.value = 'de'
  assert.equal(t('save.work'), 'Arbeit speichern')
  assert.equal(t('webSave.later'), 'Later')            // ricaduta sull'inglese
  assert.equal(bt('book.section.chapter', { n: 3 }), 'Kapitel 3')
  assert.equal(bt('book.untitled'), 'Untitled')
  reset()
})

test('lingua sconosciuta (pacchetto tolto): inglese', () => {
  reset()
  uiLanguage.value = 'fr'
  assert.equal(t('save.work'), 'Save Work')
  reset()
})

test('pacchetto: si scartano markup, testi troppo lunghi, chiavi sconosciute e valori non testuali', () => {
  const { catalog } = validatePack({
    meta: { code: 'fr', name: 'Français' },
    ui: {
      'save.work': '<img src=x onerror=alert(1)>',
      'webSave.later': 'x'.repeat(PACK_MAX_TEXT + 1),
      'table.rows.one': 42,
      'chiave.inventata': 'Bonjour',
      'desktop.update.later': 'Plus tard',
    },
  }, IT)
  assert.ok(catalog)
  assert.deepEqual(Object.keys(catalog.ui), ['desktop.update.later'])
  assert.deepEqual(catalog.book, {})
})

test('pacchetto: intestazione non valida rifiutata', () => {
  assert.deepEqual(validatePack(null, IT).errors, ['not-an-object'])
  assert.deepEqual(validatePack('testo', IT).errors, ['not-an-object'])
  assert.deepEqual(validatePack({ meta: { code: 'it', name: 'Italiano' } }, IT).errors, ['builtin-code'])
  assert.deepEqual(validatePack({ meta: { code: 'EN', name: 'x' } }, IT).errors, ['bad-code'])
  assert.deepEqual(validatePack({ meta: { code: 'de', name: '' } }, IT).errors, ['bad-name'])
  assert.deepEqual(validatePack({ meta: { code: '../x', name: 'x' } }, IT).errors, ['bad-code'])
})

test('il modello per i traduttori è un pacchetto valido e completo', () => {
  const { catalog, errors, missing } = validatePack({ ...JSON.parse(packTemplate(EN)), meta: { code: 'de', name: 'Deutsch' } }, IT)
  assert.deepEqual(errors, [])
  assert.equal(missing, 0)
  assert.equal(catalog?.ui['save.work'], 'Save Work')
})

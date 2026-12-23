import assert from 'node:assert/strict'
import test from 'node:test'
import { useQuoteClientSearch } from '../src/composables/useQuoteClientSearch.ts'

test('Nabídka najde i odběratele mimo první stránku a ignoruje opožděný výsledek', async () => {
  const clients = Array.from({ length: 251 }, (_, id) => ({ id, company_name: 'Test ' + id }))
  const first = Promise.withResolvers()
  const errors = []
  const search = useQuoteClientSearch(({ q, role, archived, per_page }) => {
    assert.equal(role, 'customers')
    assert.equal(archived, false)
    if (!q) return first.promise
    return { data: clients.filter(c => c.company_name.includes(q)).slice(0, per_page) }
  }, e => errors.push(e))
  const initial = search.onClientSearch('')
  assert.equal(search.clientsLoading.value, true)
  await search.onClientSearch('Test 250')
  first.resolve({ data: clients.slice(0, 50) })
  await initial
  assert.deepEqual(errors, [])
  assert.deepEqual(search.clientResults.value, [clients[250]])
  assert.equal(search.clientsLoading.value, false)
})

test('Při chybě adresáře nezůstanou v nabídce staré výsledky', async () => {
  const errors = []
  const search = useQuoteClientSearch(async () => { throw new Error('test') }, e => errors.push(e))
  search.clientResults.value = [{ id: 1 }]
  await search.onClientSearch('Test')
  assert.deepEqual(search.clientResults.value, [])
  assert.equal(errors.length, 1)
  assert.equal(search.clientsLoading.value, false)
})

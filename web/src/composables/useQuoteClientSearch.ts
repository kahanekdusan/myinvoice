import { ref } from 'vue'
import type { Client, clientsApi } from '@/api/clients'

export function useQuoteClientSearch(list: typeof clientsApi.list, onError: (error: unknown) => void) {
  const clientResults = ref<Client[]>([])
  const clientsLoading = ref(false)
  let searchSequence = 0

  async function onClientSearch(query: string) {
    const sequence = ++searchSequence
    clientsLoading.value = true
    clientResults.value = []
    try {
      const { data } = await list({
        q: query || undefined, role: 'customers', archived: false, per_page: 50,
      })
      if (sequence === searchSequence) clientResults.value = data
    } catch (e) {
      if (sequence === searchSequence) onError(e)
    } finally {
      if (sequence === searchSequence) clientsLoading.value = false
    }
  }

  return { clientResults, clientsLoading, onClientSearch }
}

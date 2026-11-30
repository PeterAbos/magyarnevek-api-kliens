import { ref } from 'vue'

/**
 * Tokenes (pageToken) lapozás előre-hátra.
 * Az API csak nextPageToken-t ad, ezért az eddigi oldalak tokenjeit megjegyezzük.
 * fetcher(pageToken) -> { data, nextPageToken }
 */
export function usePager(fetcher) {
  const items = ref([])
  const loading = ref(false)
  const loaded = ref(false)
  const error = ref('')
  const page = ref(0)
  const nextToken = ref(null)
  const tokens = [null]
  let seq = 0

  async function load(p) {
    const mine = ++seq
    loading.value = true
    error.value = ''
    try {
      const res = await fetcher(tokens[p] || undefined)
      if (mine !== seq) return
      items.value = res.data || []
      nextToken.value = res.nextPageToken || null
      tokens[p + 1] = nextToken.value
      page.value = p
      loaded.value = true
    } catch (e) {
      if (mine === seq) { error.value = e.message; items.value = [] }
    } finally {
      if (mine === seq) loading.value = false
    }
  }

  return {
    items, loading, loaded, error, page, nextToken,
    reset: () => { tokens.length = 1; return load(0) },
    next: () => nextToken.value && load(page.value + 1),
    prev: () => page.value > 0 && load(page.value - 1)
  }
}

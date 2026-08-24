import { onMounted, onUnmounted, ref } from 'vue'
import { MOTIVATIONS, pickQuote } from '../lib/constants'

export function useQuote(intervalMs = 8000) {
  const quote = ref(pickQuote(MOTIVATIONS))
  let timer

  function refresh() {
    let next = pickQuote(MOTIVATIONS)
    let guard = 0
    while (next === quote.value && guard < 6) {
      next = pickQuote(MOTIVATIONS)
      guard += 1
    }
    quote.value = next
  }

  onMounted(() => {
    timer = setInterval(refresh, intervalMs)
  })

  onUnmounted(() => {
    if (timer) clearInterval(timer)
  })

  return { quote, refresh }
}

import { ref, watch } from 'vue'
import { THEMES } from '../lib/constants'

const STORAGE_KEY = 'daily-todo-theme'

function detectInitial() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved && THEMES.some((t) => t.id === saved)) return saved
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark'
  return 'light'
}

const theme = ref(detectInitial())

function applyTheme(id) {
  document.documentElement.setAttribute('data-theme', id)
}

applyTheme(theme.value)

watch(theme, (id) => {
  applyTheme(id)
  localStorage.setItem(STORAGE_KEY, id)
})

export function useTheme() {
  function setTheme(id) {
    if (!THEMES.some((t) => t.id === id)) return
    theme.value = id
  }

  function cycleTheme() {
    const idx = THEMES.findIndex((t) => t.id === theme.value)
    setTheme(THEMES[(idx + 1) % THEMES.length].id)
  }

  return { theme, setTheme, cycleTheme, themes: THEMES }
}

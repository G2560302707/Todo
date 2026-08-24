<script setup>
import { computed } from 'vue'
import { useTheme } from '../composables/useTheme'

const props = defineProps({
  keyword: { type: String, default: '' },
  planDate: { type: String, required: true },
  view: { type: String, required: true },
})

const emit = defineEmits([
  'update:keyword',
  'update:planDate',
  'update:view',
  'shift-date',
  'create',
  'go-today',
  'members',
  'export',
  'import',
])

const { theme, setTheme, themes } = useTheme()
const themeOpen = defineModel('themeOpen', { type: Boolean, default: false })

const dateLabel = computed(() => {
  const [, m, d] = props.planDate.split('-')
  return `${Number(m)}月${Number(d)}日`
})
</script>

<template>
  <header class="header">
    <div class="left">
      <div class="brand anim-fade-up">
        <div class="brand-mark" aria-hidden="true"><span class="brand-dot" /></div>
        <div class="brand-text">
          <h1>日进</h1>
        </div>
      </div>

      <nav class="tabs anim-fade-up" style="animation-delay: 0.05s">
        <button
          type="button"
          class="tab"
          :class="{ active: view === 'tasks' }"
          @click="emit('update:view', 'tasks')"
        >
          待办
        </button>
        <button
          type="button"
          class="tab"
          :class="{ active: view === 'screen' }"
          @click="emit('update:view', 'screen')"
        >
          智慧大屏
        </button>
      </nav>
    </div>

    <div class="header-controls anim-fade-up" style="animation-delay: 0.1s">
      <div v-if="view === 'tasks'" class="date-nav">
        <button class="icon-btn" type="button" aria-label="前一天" @click="emit('shift-date', -1)">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M15 6l-6 6 6 6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <button class="date-label" type="button" title="点选日期 / 回到今日文字区可点">
          <span @click="emit('go-today')">{{ dateLabel }}</span>
          <input
            class="date-input"
            type="date"
            :value="planDate"
            @change="emit('update:planDate', $event.target.value)"
          />
        </button>
        <button class="icon-btn" type="button" aria-label="后一天" @click="emit('shift-date', 1)">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>

      <label v-if="view === 'tasks'" class="search">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" stroke-linecap="round" />
        </svg>
        <input
          type="search"
          placeholder="搜索…"
          :value="keyword"
          @input="emit('update:keyword', $event.target.value)"
        />
      </label>

      <div class="theme-wrap">
        <button
          class="icon-btn"
          type="button"
          aria-label="切换主题"
          :aria-expanded="themeOpen"
          @click.stop="themeOpen = !themeOpen"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="4" />
            <path
              d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
              stroke-linecap="round"
            />
          </svg>
        </button>
        <Transition name="fade">
          <div v-if="themeOpen" class="theme-menu" role="listbox" @click.stop>
            <button
              v-for="t in themes"
              :key="t.id"
              type="button"
              class="theme-option"
              :class="{ active: theme === t.id }"
              @click="setTheme(t.id); themeOpen = false"
            >
              <span class="swatch" :style="{ background: t.swatch }" />
              {{ t.label }}
            </button>
          </div>
        </Transition>
      </div>

      <div v-if="view === 'tasks'" class="data-wrap">
        <button class="ghost-btn" type="button" title="导出备份" @click="emit('export')">导出</button>
        <button class="ghost-btn" type="button" title="导入备份" @click="emit('import')">导入</button>
      </div>

      <button
        v-if="view === 'tasks'"
        class="ghost-btn"
        type="button"
        title="管理负责人"
        @click="emit('members')"
      >
        负责人
      </button>

      <button v-if="view === 'tasks'" class="create-btn" type="button" @click="emit('create')">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2">
          <path d="M12 5v14M5 12h14" stroke-linecap="round" />
        </svg>
        新建
      </button>
    </div>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  padding: 0.95rem 1.5rem;
  position: sticky;
  top: 0;
  z-index: 40;
  background: color-mix(in srgb, var(--bg) 75%, transparent);
  backdrop-filter: var(--header-blur);
  border-bottom: 1px solid var(--border);
}

.left {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.brand-mark {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: var(--accent-soft);
  display: grid;
  place-items: center;
  position: relative;
  overflow: hidden;
}

.brand-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 22%, transparent);
  animation: pulse-dot 2.6s ease-in-out infinite;
}

.brand-text h1 {
  font-family: var(--font-display);
  font-size: 1.4rem;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.tabs {
  display: flex;
  padding: 0.2rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 999px;
  gap: 0.15rem;
}

.tab {
  padding: 0.4rem 0.95rem;
  font-size: 0.86rem;
  font-weight: 500;
  color: var(--text-soft);
  border-radius: 999px;
  transition:
    background 0.25s ease,
    color 0.25s ease,
    transform 0.3s var(--ease-spring);
}

.tab:hover {
  color: var(--text);
}

.tab.active {
  background: var(--accent);
  color: #fff;
  box-shadow: 0 4px 14px color-mix(in srgb, var(--accent) 30%, transparent);
}

.header-controls {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
}

.date-nav {
  display: flex;
  align-items: center;
  gap: 0.15rem;
  padding: 0.15rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.date-label {
  position: relative;
  padding: 0.4rem 0.65rem;
  font-weight: 500;
  font-size: 0.88rem;
  border-radius: var(--radius-sm);
}

.date-input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}

.icon-btn {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-sm);
  color: var(--text-soft);
  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.3s var(--ease-spring);
}

.icon-btn:hover {
  background: var(--accent-soft);
  color: var(--accent);
  transform: scale(1.08);
}

.icon-btn:active {
  transform: scale(0.92);
}

.search {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  width: 160px;
  padding: 0.48rem 0.75rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  color: var(--text-faint);
  transition:
    width 0.35s var(--ease-spring),
    border-color 0.2s ease,
    box-shadow 0.25s ease;
}

.search:focus-within {
  width: 220px;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
  color: var(--accent);
}

.search input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text);
  min-width: 0;
}

.theme-wrap {
  position: relative;
}

.theme-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 148px;
  padding: 0.4rem;
  background: var(--surface-solid);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: 0 16px 40px color-mix(in srgb, var(--text) 12%, transparent);
  z-index: 50;
  animation: bounce-in 0.4s var(--ease-spring);
  display: grid;
  gap: 0.15rem;
  max-height: 320px;
  overflow: auto;
}

.theme-option {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.5rem 0.6rem;
  border-radius: var(--radius-sm);
  font-size: 0.86rem;
  transition:
    background 0.2s ease,
    transform 0.25s var(--ease-spring);
}

.theme-option:hover {
  background: var(--accent-soft);
  transform: translateX(3px);
}

.theme-option.active {
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 600;
}

.swatch {
  width: 12px;
  height: 12px;
  border-radius: 4px;
}

.data-wrap {
  display: flex;
  gap: 0.35rem;
}

.ghost-btn {
  padding: 0.55rem 0.85rem;
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text-soft);
  font-weight: 600;
  font-size: 0.86rem;
  border-radius: var(--radius-md);
  transition:
    background 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease,
    transform 0.3s var(--ease-spring);
}

.ghost-btn:hover {
  color: var(--accent);
  border-color: color-mix(in srgb, var(--accent) 28%, transparent);
  background: var(--accent-soft);
  transform: translateY(-1px);
}

.create-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.55rem 0.95rem;
  background: var(--accent);
  color: #fff;
  font-weight: 600;
  font-size: 0.88rem;
  border-radius: var(--radius-md);
  transition:
    background 0.2s ease,
    transform 0.3s var(--ease-spring),
    box-shadow 0.25s ease;
}

.create-btn:hover {
  background: var(--accent-hover);
  transform: translateY(-2px) scale(1.02);
  box-shadow: 0 10px 24px color-mix(in srgb, var(--accent) 32%, transparent);
}

.create-btn:active {
  transform: scale(0.96);
}

@media (max-width: 720px) {
  .search {
    width: 100%;
    order: 5;
  }
  .search:focus-within {
    width: 100%;
  }
}
</style>

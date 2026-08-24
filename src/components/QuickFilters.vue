<script setup>
import { QUICK_VIEWS } from '../lib/constants'

defineProps({
  quickView: { type: String, required: true },
})

const emit = defineEmits(['update:quickView'])
</script>

<template>
  <div class="filters anim-fade-up" style="animation-delay: 0.14s">
    <button
      v-for="v in QUICK_VIEWS"
      :key="v.id"
      type="button"
      class="chip"
      :class="{ active: quickView === v.id }"
      @click="emit('update:quickView', v.id)"
    >
      {{ v.label }}
    </button>
    <span class="hint">拖拽左侧手柄可排序</span>
  </div>
</template>

<style scoped>
.filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.chip {
  padding: 0.4rem 0.85rem;
  font-size: 0.84rem;
  color: var(--text-soft);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 999px;
  transition:
    background 0.25s ease,
    color 0.25s ease,
    border-color 0.25s ease,
    transform 0.3s var(--ease-spring);
}

.chip:hover {
  transform: translateY(-2px);
  color: var(--text);
}

.chip.active {
  background: var(--accent-soft);
  color: var(--accent);
  border-color: color-mix(in srgb, var(--accent) 28%, transparent);
  font-weight: 600;
  transform: translateY(-1px) scale(1.03);
}

.hint {
  margin-left: auto;
  font-size: 0.75rem;
  color: var(--text-faint);
}

@media (max-width: 640px) {
  .hint {
    width: 100%;
    margin-left: 0;
  }
}
</style>

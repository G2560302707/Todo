<script setup>
import { useToast } from '../composables/useToast'

const { toasts } = useToast()
</script>

<template>
  <div class="toast-stack" aria-live="polite">
    <TransitionGroup name="fade">
      <div v-for="t in toasts" :key="t.id" class="toast" :class="t.type">
        {{ t.message }}
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-stack {
  position: fixed;
  right: 1.25rem;
  bottom: 1.25rem;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  pointer-events: none;
}

.toast {
  min-width: 180px;
  max-width: 320px;
  padding: 0.75rem 1rem;
  border-radius: var(--radius-md);
  background: var(--surface-solid);
  border: 1px solid var(--border);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.14);
  font-size: 0.88rem;
  font-weight: 500;
  animation: toast-in 0.4s var(--ease-spring);
}

.toast.success {
  border-color: color-mix(in srgb, var(--success) 35%, transparent);
  color: var(--success);
}

.toast.info {
  border-color: color-mix(in srgb, var(--accent) 35%, transparent);
  color: var(--text);
}

.toast.danger {
  border-color: color-mix(in srgb, var(--danger) 35%, transparent);
  color: var(--danger);
}
</style>

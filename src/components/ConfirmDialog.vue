<script setup>
import ModalShell from './ModalShell.vue'

defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '确认' },
  message: { type: String, default: '' },
  confirmText: { type: String, default: '确定' },
  danger: { type: Boolean, default: false },
})

const emit = defineEmits(['close', 'confirm'])
</script>

<template>
  <ModalShell :open="open" :title="title" width="380px" @close="emit('close')">
    <p class="msg">{{ message }}</p>
    <template #footer>
      <button type="button" class="btn ghost" @click="emit('close')">取消</button>
      <button type="button" class="btn primary" :class="{ danger }" @click="emit('confirm')">
        {{ confirmText }}
      </button>
    </template>
  </ModalShell>
</template>

<style scoped>
.msg {
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--text-soft);
  padding: 0.25rem 0 0.5rem;
}

.btn {
  padding: 0.58rem 1.15rem;
  border-radius: var(--radius-md);
  font-weight: 600;
  font-size: 0.9rem;
  transition:
    transform 0.25s var(--ease-spring),
    background 0.2s ease;
}

.btn:hover {
  transform: translateY(-1px);
}

.btn:active {
  transform: scale(0.96);
}

.ghost {
  background: var(--bg-muted);
  color: var(--text-soft);
}

.primary {
  background: var(--accent);
  color: #fff;
}

.primary.danger {
  background: var(--danger);
}
</style>

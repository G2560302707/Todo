<script setup>
import { ref } from 'vue'
import TaskItem from './TaskItem.vue'

const props = defineProps({
  tasks: { type: Array, required: true },
  viewDate: { type: String, required: true },
})

const emit = defineEmits(['toggle', 'edit', 'remove', 'progress', 'create', 'reorder'])

const dragId = ref(null)
const overId = ref(null)

function onDragStart(id, e) {
  dragId.value = id
  e.dataTransfer.effectAllowed = 'move'
  e.dataTransfer.setData('text/plain', id)
  if (e.target instanceof HTMLElement) {
    requestAnimationFrame(() => {
      /* allow ghost */
    })
  }
}

function onDragOver(id) {
  if (!dragId.value || dragId.value === id) return
  overId.value = id
}

function onDrop(id) {
  if (!dragId.value || dragId.value === id) {
    resetDrag()
    return
  }
  const ids = props.tasks.map((t) => t.id)
  const from = ids.indexOf(dragId.value)
  const to = ids.indexOf(id)
  if (from < 0 || to < 0) {
    resetDrag()
    return
  }
  ids.splice(from, 1)
  ids.splice(to, 0, dragId.value)
  emit('reorder', ids)
  resetDrag()
}

function onDragEnd() {
  resetDrag()
}

function resetDrag() {
  dragId.value = null
  overId.value = null
}
</script>

<template>
  <section class="list-panel anim-fade-up" style="animation-delay: 0.18s">
    <div class="list-wrap">
      <TransitionGroup v-if="tasks.length" name="list" tag="div" class="list">
        <div
          v-for="task in tasks"
          :key="task.id"
          class="row"
          :class="{ 'drop-target': overId === task.id && dragId !== task.id }"
        >
          <TaskItem
            :task="task"
            :view-date="viewDate"
            :dragging="dragId === task.id"
            @toggle="emit('toggle', $event)"
            @edit="emit('edit', $event)"
            @remove="emit('remove', $event)"
            @progress="(id, value) => emit('progress', id, value)"
            @drag-start="onDragStart"
            @drag-over="onDragOver"
            @drop="onDrop"
            @drag-end="onDragEnd"
          />
        </div>
      </TransitionGroup>

      <div v-else class="empty">
        <div class="empty-orb" aria-hidden="true" />
        <h3>这一天还很清静</h3>
        <p>从一件小事开始，进度自然生长。</p>
        <button type="button" class="empty-btn" @click="emit('create')">新建任务</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.list-panel {
  min-width: 0;
}

.list-wrap {
  position: relative;
  min-height: 200px;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  position: relative;
}

.row {
  transition: transform 0.35s var(--ease-spring);
}

.row.drop-target {
  transform: translateY(4px);
}

.row.drop-target :deep(.task) {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 0.4rem;
  padding: 3.2rem 1.5rem;
  background: var(--surface);
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius-lg);
}

.empty-orb {
  width: 52px;
  height: 52px;
  margin-bottom: 0.4rem;
  border-radius: 50%;
  background: radial-gradient(
    circle at 35% 30%,
    color-mix(in srgb, var(--accent) 40%, white),
    var(--accent-soft)
  );
  animation: float-soft 3.2s ease-in-out infinite;
}

.empty h3 {
  font-family: var(--font-display);
  font-size: 1.15rem;
}

.empty p {
  font-size: 0.88rem;
  color: var(--text-soft);
  margin-bottom: 0.55rem;
}

.empty-btn {
  padding: 0.55rem 1.05rem;
  border-radius: var(--radius-md);
  background: var(--accent);
  color: #fff;
  font-weight: 600;
  font-size: 0.88rem;
  transition:
    transform 0.3s var(--ease-spring),
    background 0.2s ease;
}

.empty-btn:hover {
  background: var(--accent-hover);
  transform: translateY(-2px) scale(1.03);
}
</style>

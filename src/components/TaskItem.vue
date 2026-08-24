<script setup>
import { computed, ref } from 'vue'
import { isDoneOnDay, isOverdue, priorityLabel, statusLabel, todayStr } from '../lib/constants'

const props = defineProps({
  task: { type: Object, required: true },
  viewDate: { type: String, required: true },
  dragging: { type: Boolean, default: false },
})

const emit = defineEmits(['toggle', 'edit', 'remove', 'progress', 'drag-start', 'drag-over', 'drop', 'drag-end'])

const popping = ref(false)
const overdue = computed(() => isOverdue(props.task))
const doneOnDay = computed(() => isDoneOnDay(props.task, props.viewDate))
const viewingToday = computed(() => props.viewDate === todayStr())

const displayStatus = computed(() => {
  if (!props.task.recurring) return props.task.status
  if (doneOnDay.value) return 'done'
  // 其它日期按未完成展示；当天仍保留进行中
  if (viewingToday.value && props.task.status === 'in_progress') return 'in_progress'
  return 'todo'
})

const displayProgress = computed(() => {
  if (!props.task.recurring) return props.task.progress
  if (doneOnDay.value) return 100
  if (viewingToday.value) return props.task.progress
  return 0
})

const initial = computed(() => (props.task.assignee || '?').slice(0, 1))

function onToggle() {
  popping.value = true
  emit('toggle', props.task.id)
  setTimeout(() => {
    popping.value = false
  }, 480)
}

function onProgressInput(e) {
  emit('progress', props.task.id, Number(e.target.value))
}
</script>

<template>
  <article
    class="task"
    :class="[
      `status-${displayStatus}`,
      `priority-${task.priority}`,
      { done: doneOnDay, overdue, dragging },
    ]"
    draggable="false"
    @dragover.prevent="emit('drag-over', task.id)"
    @drop.prevent="emit('drop', task.id)"
  >
    <button
      class="handle"
      type="button"
      title="拖拽排序"
      draggable="true"
      aria-label="拖拽排序"
      @dragstart.stop="emit('drag-start', task.id, $event)"
      @dragend="emit('drag-end')"
    >
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
        <circle cx="9" cy="7" r="1.4" />
        <circle cx="15" cy="7" r="1.4" />
        <circle cx="9" cy="12" r="1.4" />
        <circle cx="15" cy="12" r="1.4" />
        <circle cx="9" cy="17" r="1.4" />
        <circle cx="15" cy="17" r="1.4" />
      </svg>
    </button>

    <button
      class="check"
      type="button"
      :class="{ checked: doneOnDay, pop: popping }"
      :aria-label="doneOnDay ? '标为未完成' : '标为完成'"
      @click="onToggle"
    >
      <svg v-if="doneOnDay" viewBox="0 0 24 24" width="13" height="13" fill="none">
        <path
          class="check-path"
          d="M5 12.5l4.5 4.5L19 7"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <div class="body" @dblclick="emit('edit', task)">
      <div class="top">
        <h3 class="title">{{ task.title }}</h3>
        <div class="badges">
          <span v-if="task.recurring" class="badge recurring">每日</span>
          <span class="badge priority">{{ priorityLabel(task.priority) }}</span>
          <span class="badge status">{{ statusLabel(displayStatus) }}</span>
          <span v-if="overdue" class="badge danger">逾期</span>
        </div>
      </div>

      <div class="meta">
        <div class="assignee">
          <span class="avatar">{{ initial }}</span>
          <span>{{ task.assignee }}</span>
        </div>
        <div v-if="task.recurring" class="due recurring-due">常态 · 按日重置</div>
        <div v-else class="due carry-due">无截止 · 未完成自动延续</div>
        <div v-if="task.tags.length" class="tags">
          <span v-for="tag in task.tags" :key="tag" class="tag">{{ tag }}</span>
        </div>
      </div>

      <div class="progress-row">
        <input
          class="range"
          type="range"
          min="0"
          max="100"
          step="5"
          :value="displayProgress"
          :disabled="task.recurring && !viewingToday"
          @input="onProgressInput"
        />
        <span class="pct">{{ displayProgress }}%</span>
      </div>
    </div>

    <div class="actions">
      <button type="button" class="act" aria-label="编辑" @click="emit('edit', task)">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M4 20h4l10.5-10.5-4-4L4 16v4z" stroke-linejoin="round" />
          <path d="M13.5 6.5l4 4" stroke-linecap="round" />
        </svg>
      </button>
      <button type="button" class="act danger" aria-label="删除" @click="emit('remove', task.id)">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
          <path
            d="M5 7h14M10 11v6M14 11v6M8 7l1-2h6l1 2M7 7l1 12h8l1-12"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>
  </article>
</template>

<style scoped>
.task {
  display: grid;
  grid-template-columns: auto auto 1fr auto;
  gap: 0.7rem;
  align-items: start;
  padding: 0.95rem 1rem;
  background: var(--surface-solid);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  border-left: 3px solid var(--p-color, var(--border-strong));
  transition:
    transform 0.35s var(--ease-spring),
    box-shadow 0.3s ease,
    opacity 0.25s ease,
    border-color 0.25s ease;
}

.task:hover {
  transform: translateY(-3px) scale(1.005);
  box-shadow: 0 14px 32px color-mix(in srgb, var(--text) 7%, transparent);
}

.task.dragging {
  opacity: 0.45;
  transform: scale(0.98);
}

.task.done {
  opacity: 0.7;
}
.task.done .title {
  text-decoration: line-through;
  color: var(--text-soft);
}

.handle {
  width: 28px;
  height: 28px;
  margin-top: 0.1rem;
  display: grid;
  place-items: center;
  border-radius: 8px;
  color: var(--text-faint);
  cursor: grab;
  transition:
    color 0.2s ease,
    background 0.2s ease,
    transform 0.3s var(--ease-spring);
}

.handle:hover {
  color: var(--accent);
  background: var(--accent-soft);
  transform: scale(1.1);
}

.handle:active {
  cursor: grabbing;
  transform: scale(0.92);
}

.check {
  width: 22px;
  height: 22px;
  margin-top: 0.2rem;
  border-radius: 7px;
  border: 1.5px solid var(--border-strong);
  display: grid;
  place-items: center;
  color: #fff;
  transition:
    background 0.25s ease,
    border-color 0.25s ease,
    transform 0.35s var(--ease-spring);
}

.check:hover {
  border-color: var(--accent);
  transform: scale(1.1);
}

.check.checked {
  background: var(--success);
  border-color: var(--success);
}

.check.pop {
  animation: pop 0.48s var(--ease-spring);
}

.check-path {
  stroke-dasharray: 24;
  animation: check-draw 0.35s var(--ease-out) both;
}

.body {
  min-width: 0;
  cursor: default;
}

.top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem 0.65rem;
  margin-bottom: 0.4rem;
}

.title {
  font-size: 0.98rem;
  font-weight: 600;
  line-height: 1.35;
}

.badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.badge {
  font-size: 0.68rem;
  font-weight: 600;
  padding: 0.15rem 0.42rem;
  border-radius: 5px;
  background: var(--bg-muted);
  color: var(--text-soft);
}

.badge.priority {
  color: var(--p-color);
  background: color-mix(in srgb, var(--p-color) 14%, transparent);
}
.badge.status {
  color: var(--s-color);
  background: color-mix(in srgb, var(--s-color) 14%, transparent);
}
.badge.danger {
  color: var(--danger);
  background: color-mix(in srgb, var(--danger) 12%, transparent);
}
.badge.recurring {
  color: var(--accent);
  background: var(--accent-soft);
}

.due.recurring-due {
  color: var(--accent);
  font-weight: 500;
}

.due.carry-due {
  color: var(--text-faint);
  font-weight: 500;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem 0.9rem;
  margin-bottom: 0.6rem;
  font-size: 0.8rem;
  color: var(--text-soft);
}

.assignee {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.avatar {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  display: grid;
  place-items: center;
  font-size: 0.65rem;
  font-weight: 700;
  color: var(--accent);
  background: var(--accent-soft);
}

.due.danger {
  color: var(--danger);
  font-weight: 600;
}

.tags {
  display: flex;
  gap: 0.25rem;
}
.tag {
  font-size: 0.7rem;
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
  background: var(--bg-muted);
  color: var(--text-faint);
}

.progress-row {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.range {
  flex: 1;
  appearance: none;
  height: 5px;
  border-radius: 999px;
  background: var(--ring-track);
  outline: none;
}

.range:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.range::-webkit-slider-thumb {
  appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--accent);
  border: 2px solid var(--surface-solid);
  cursor: pointer;
  transition: transform 0.25s var(--ease-spring);
}
.range::-webkit-slider-thumb:hover {
  transform: scale(1.25);
}

.pct {
  width: 2.5rem;
  text-align: right;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.task:hover .actions {
  opacity: 1;
}

.act {
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-sm);
  color: var(--text-soft);
  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.25s var(--ease-spring);
}

.act:hover {
  background: var(--bg-muted);
  color: var(--text);
  transform: scale(1.1);
}

.act.danger:hover {
  background: color-mix(in srgb, var(--danger) 12%, transparent);
  color: var(--danger);
}

@media (max-width: 640px) {
  .task {
    grid-template-columns: auto auto 1fr;
  }
  .actions {
    grid-column: 2 / -1;
    flex-direction: row;
    justify-content: flex-end;
    opacity: 1;
  }
}
</style>

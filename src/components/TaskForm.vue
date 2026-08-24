<script setup>
import { computed, reactive, watch } from 'vue'
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  TAG_OPTIONS,
  todayStr,
} from '../lib/constants'
import ModalShell from './ModalShell.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  task: { type: Object, default: null },
  members: { type: Array, required: true },
  defaultPlanDate: { type: String, required: true },
})

const emit = defineEmits(['close', 'save', 'manage-members'])

const form = reactive(emptyForm())

const assigneeOptions = computed(() => {
  const list = [...props.members]
  if (form.assignee && !list.includes(form.assignee)) list.unshift(form.assignee)
  return list
})

function emptyForm() {
  return {
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    progress: 0,
    assignee: '',
    dueDate: '',
    planDate: todayStr(),
    tags: [],
    recurring: false,
  }
}

watch(
  () => [props.open, props.task],
  () => {
    if (!props.open) return
    if (props.task) {
      Object.assign(form, {
        title: props.task.title,
        description: props.task.description || '',
        status: props.task.status,
        priority: props.task.priority,
        progress: props.task.progress,
        assignee: props.task.assignee,
        dueDate: props.task.dueDate || '',
        planDate: props.task.planDate,
        tags: [...(props.task.tags || [])],
        recurring: Boolean(props.task.recurring),
      })
    } else {
      Object.assign(form, emptyForm(), {
        planDate: props.defaultPlanDate,
        assignee: props.members[0] || '',
      })
    }
  },
  { immediate: true },
)

watch(
  () => form.recurring,
  (on) => {
    if (on) form.dueDate = ''
  },
)

function toggleTag(tag) {
  if (form.tags.includes(tag)) form.tags = form.tags.filter((t) => t !== tag)
  else form.tags = [...form.tags, tag]
}

function onSubmit() {
  if (!form.title.trim()) return
  if (!form.assignee) return
  emit('save', { ...form, dueDate: '', tags: [...form.tags] })
}
</script>

<template>
  <ModalShell
    :open="open"
    :title="task ? '编辑任务' : '新建任务'"
    width="480px"
    @close="emit('close')"
  >
    <form class="form" @submit.prevent="onSubmit">
      <label class="field">
        <span>标题</span>
        <input v-model="form.title" type="text" maxlength="50" placeholder="今天要完成什么？" required autofocus />
      </label>

      <label class="field">
        <span>备注</span>
        <textarea v-model="form.description" rows="2" placeholder="可选" />
      </label>

      <label class="check-row">
        <input v-model="form.recurring" type="checkbox" />
        <span class="check-copy">
          <strong>常态化任务</strong>
          <em>每天都要做；切换日期后自动变为未完成</em>
        </span>
      </label>

      <div class="grid">
        <label class="field">
          <span>状态</span>
          <select v-model="form.status">
            <option v-for="s in STATUS_OPTIONS" :key="s.value" :value="s.value">{{ s.label }}</option>
          </select>
        </label>
        <label class="field">
          <span>优先级</span>
          <select v-model="form.priority">
            <option v-for="p in PRIORITY_OPTIONS" :key="p.value" :value="p.value">{{ p.label }}</option>
          </select>
        </label>
      </div>

      <label class="field">
        <span>进度 {{ form.progress }}%</span>
        <input v-model.number="form.progress" type="range" min="0" max="100" step="5" />
      </label>

      <div class="grid">
        <div class="field">
          <div class="label-row">
            <span>负责人</span>
            <button type="button" class="linkish" @click="emit('manage-members')">管理</button>
          </div>
          <select v-model="form.assignee" required>
            <option disabled value="">请选择</option>
            <option v-for="name in assigneeOptions" :key="name" :value="name">{{ name }}</option>
          </select>
          <p v-if="!members.length" class="hint-warn">还没有负责人，请先添加。</p>
        </div>
        <label v-if="!form.recurring" class="field">
          <span>所属日期</span>
          <input v-model="form.planDate" type="date" required />
        </label>
        <div v-else class="field">
          <span>所属日期</span>
          <div class="muted-box">每日 · 自动出现</div>
        </div>
      </div>

      <div v-if="!form.recurring" class="field">
        <span>截止与延续</span>
        <div class="muted-box">无需截止日期 · 未完成将自动延续到后续日期</div>
      </div>

      <div class="field">
        <span>标签</span>
        <div class="tag-picks">
          <button
            v-for="tag in TAG_OPTIONS"
            :key="tag"
            type="button"
            class="tag-pick"
            :class="{ on: form.tags.includes(tag) }"
            @click="toggleTag(tag)"
          >
            {{ tag }}
          </button>
        </div>
      </div>
    </form>

    <template #footer>
      <button type="button" class="btn ghost" @click="emit('close')">取消</button>
      <button type="button" class="btn primary" :disabled="!members.length" @click="onSubmit">保存</button>
    </template>
  </ModalShell>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field > span,
.label-row span {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-soft);
  letter-spacing: 0.04em;
}

.label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.linkish {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--accent);
  padding: 0.1rem 0.2rem;
}

.linkish:hover {
  text-decoration: underline;
}

.field input,
.field select,
.field textarea {
  padding: 0.62rem 0.75rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-elevated);
  outline: none;
  transition:
    border-color 0.2s ease,
    box-shadow 0.25s ease,
    transform 0.25s var(--ease-spring);
}

.field input:focus,
.field select:focus,
.field textarea:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
  transform: translateY(-1px);
}

.field textarea {
  resize: vertical;
  min-height: 64px;
}

.field input[type='range'] {
  padding: 0;
  border: none;
  background: transparent;
  accent-color: var(--accent);
  box-shadow: none;
}

.check-row {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  padding: 0.7rem 0.8rem;
  border-radius: var(--radius-sm);
  background: var(--accent-soft);
  border: 1px solid color-mix(in srgb, var(--accent) 22%, transparent);
  cursor: pointer;
}

.check-row input {
  margin-top: 0.2rem;
  accent-color: var(--accent);
}

.check-copy {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.check-copy strong {
  font-size: 0.9rem;
  font-weight: 650;
}

.check-copy em {
  font-style: normal;
  font-size: 0.75rem;
  color: var(--text-soft);
}

.muted-box {
  padding: 0.62rem 0.75rem;
  border-radius: var(--radius-sm);
  border: 1px dashed var(--border);
  background: var(--bg-muted);
  color: var(--text-soft);
  font-size: 0.86rem;
}

.hint-warn {
  font-size: 0.75rem;
  color: var(--danger);
}

.tag-picks {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.tag-pick {
  padding: 0.32rem 0.6rem;
  font-size: 0.78rem;
  border-radius: 999px;
  background: var(--bg-muted);
  color: var(--text-soft);
  border: 1px solid transparent;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.25s var(--ease-spring);
}

.tag-pick:hover {
  transform: translateY(-2px);
}

.tag-pick.on {
  background: var(--accent-soft);
  color: var(--accent);
  border-color: color-mix(in srgb, var(--accent) 28%, transparent);
  font-weight: 600;
}

.btn {
  padding: 0.58rem 1.15rem;
  border-radius: var(--radius-md);
  font-weight: 600;
  font-size: 0.9rem;
  transition:
    transform 0.25s var(--ease-spring),
    background 0.2s ease,
    opacity 0.2s ease;
}

.btn:hover:not(:disabled) {
  transform: translateY(-1px);
}
.btn:active:not(:disabled) {
  transform: scale(0.96);
}
.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.ghost {
  background: var(--bg-muted);
  color: var(--text-soft);
}

.primary {
  background: var(--accent);
  color: #fff;
}

.primary:hover:not(:disabled) {
  background: var(--accent-hover);
}

@media (max-width: 520px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>

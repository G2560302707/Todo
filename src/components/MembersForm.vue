<script setup>
import { ref, watch } from 'vue'
import ModalShell from './ModalShell.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  members: { type: Array, required: true },
  addMember: { type: Function, required: true },
  renameMember: { type: Function, required: true },
  removeMember: { type: Function, required: true },
  moveMember: { type: Function, required: true },
})

const emit = defineEmits(['close'])

const draft = ref('')
const editingIndex = ref(-1)
const editName = ref('')
const error = ref('')

watch(
  () => props.open,
  (open) => {
    if (open) {
      draft.value = ''
      editingIndex.value = -1
      editName.value = ''
      error.value = ''
    }
  },
)

function submitAdd() {
  error.value = ''
  const result = props.addMember(draft.value)
  if (!result.ok) {
    error.value = result.message
    return
  }
  draft.value = ''
}

function startEdit(index, name) {
  editingIndex.value = index
  editName.value = name
  error.value = ''
}

function cancelEdit() {
  editingIndex.value = -1
  editName.value = ''
}

function submitRename(index) {
  error.value = ''
  const result = props.renameMember(index, editName.value)
  if (!result.ok) {
    error.value = result.message
    return
  }
  cancelEdit()
}

function submitRemove(index) {
  error.value = ''
  const result = props.removeMember(index)
  if (!result.ok) error.value = result.message
}
</script>

<template>
  <ModalShell :open="open" title="负责人" width="420px" @close="emit('close')">
    <div class="members">
      <p class="lead">维护名单后，新建任务时可直接选择。</p>

      <form class="add-row" @submit.prevent="submitAdd">
        <input
          v-model="draft"
          type="text"
          maxlength="20"
          placeholder="输入姓名后添加"
          aria-label="新负责人"
        />
        <button type="submit" class="btn primary">添加</button>
      </form>

      <p v-if="error" class="error">{{ error }}</p>

      <ul v-if="members.length" class="list">
        <li v-for="(name, index) in members" :key="`${name}-${index}`" class="item">
          <template v-if="editingIndex === index">
            <input
              v-model="editName"
              class="edit-input"
              type="text"
              maxlength="20"
              autofocus
              @keydown.enter.prevent="submitRename(index)"
              @keydown.escape="cancelEdit"
            />
            <div class="item-actions">
              <button type="button" class="btn tiny primary" @click="submitRename(index)">保存</button>
              <button type="button" class="btn tiny ghost" @click="cancelEdit">取消</button>
            </div>
          </template>
          <template v-else>
            <div class="person">
              <span class="avatar">{{ name.slice(0, 1) }}</span>
              <span class="name">{{ name }}</span>
            </div>
            <div class="item-actions">
              <button
                type="button"
                class="icon"
                title="上移"
                :disabled="index === 0"
                @click="moveMember(index, -1)"
              >
                ↑
              </button>
              <button
                type="button"
                class="icon"
                title="下移"
                :disabled="index === members.length - 1"
                @click="moveMember(index, 1)"
              >
                ↓
              </button>
              <button type="button" class="icon" title="重命名" @click="startEdit(index, name)">
                改
              </button>
              <button type="button" class="icon danger" title="删除" @click="submitRemove(index)">
                删
              </button>
            </div>
          </template>
        </li>
      </ul>

      <p v-else class="empty">还没有负责人，先添加一位吧。</p>
    </div>

    <template #footer>
      <button type="button" class="btn primary" @click="emit('close')">完成</button>
    </template>
  </ModalShell>
</template>

<style scoped>
.members {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.lead {
  font-size: 0.86rem;
  color: var(--text-soft);
  line-height: 1.5;
}

.add-row {
  display: flex;
  gap: 0.5rem;
}

.add-row input,
.edit-input {
  flex: 1;
  min-width: 0;
  padding: 0.62rem 0.75rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-elevated);
  outline: none;
  transition:
    border-color 0.2s ease,
    box-shadow 0.25s ease;
}

.add-row input:focus,
.edit-input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

.error {
  font-size: 0.8rem;
  color: var(--danger);
}

.list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  margin: 0;
  padding: 0;
}

.item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 0.55rem 0.65rem;
  border-radius: var(--radius-sm);
  background: var(--bg-muted);
  border: 1px solid transparent;
}

.person {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
}

.avatar {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--accent);
  background: var(--accent-soft);
  flex-shrink: 0;
}

.name {
  font-weight: 600;
  font-size: 0.92rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-actions {
  display: flex;
  align-items: center;
  gap: 0.2rem;
  flex-shrink: 0;
}

.icon {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 6px;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-soft);
  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.25s var(--ease-spring);
}

.icon:hover:not(:disabled) {
  background: var(--surface-solid);
  color: var(--text);
  transform: scale(1.06);
}

.icon:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.icon.danger:hover:not(:disabled) {
  background: color-mix(in srgb, var(--danger) 12%, transparent);
  color: var(--danger);
}

.empty {
  text-align: center;
  padding: 1.2rem;
  font-size: 0.86rem;
  color: var(--text-faint);
}

.btn {
  padding: 0.58rem 1.05rem;
  border-radius: var(--radius-md);
  font-weight: 600;
  font-size: 0.88rem;
  transition:
    transform 0.25s var(--ease-spring),
    background 0.2s ease;
}

.btn:hover {
  transform: translateY(-1px);
}

.btn.tiny {
  padding: 0.35rem 0.65rem;
  font-size: 0.78rem;
}

.ghost {
  background: var(--bg-muted);
  color: var(--text-soft);
}

.primary {
  background: var(--accent);
  color: #fff;
}

.primary:hover {
  background: var(--accent-hover);
}
</style>

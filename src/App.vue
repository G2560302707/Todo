<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import AppHeader from './components/AppHeader.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
import DayProgress from './components/DayProgress.vue'
import QuoteStrip from './components/QuoteStrip.vue'
import QuickFilters from './components/QuickFilters.vue'
import SmartScreen from './components/SmartScreen.vue'
import MembersForm from './components/MembersForm.vue'
import TaskForm from './components/TaskForm.vue'
import TaskList from './components/TaskList.vue'
import ToastHost from './components/ToastHost.vue'
import { useTasks } from './composables/useTasks'
import { useToast } from './composables/useToast'
import { COMPLETE_QUOTES, pickQuote, todayStr } from './lib/constants'

const {
  filters,
  dayStats,
  filteredTasks,
  members,
  dashboard,
  addTask,
  updateTask,
  patchTask,
  toggleDone,
  removeTask,
  reorderTasks,
  shiftPlanDate,
  setPlanDate,
  addMember,
  renameMember,
  removeMember,
  moveMember,
  downloadExport,
  importFromFile,
} = useTasks()

const { push } = useToast()

const view = ref('tasks')
const formOpen = ref(false)
const membersOpen = ref(false)
const editing = ref(null)
const themeOpen = ref(false)
const confirmOpen = ref(false)
const pendingRemoveId = ref(null)
const fileInput = ref(null)

function openCreate() {
  editing.value = null
  formOpen.value = true
}

function openEdit(task) {
  editing.value = task
  formOpen.value = true
}

function closeForm() {
  formOpen.value = false
  editing.value = null
}

function openMembers() {
  membersOpen.value = true
}

function saveTask(payload) {
  if (editing.value) {
    updateTask(editing.value.id, payload)
    push('已保存修改', 'success')
  } else {
    addTask(payload)
    push(pickQuote(COMPLETE_QUOTES) || '任务已创建', 'success')
  }
  closeForm()
}

function onToggle(id) {
  const result = toggleDone(id, filters.planDate)
  if (result === 'done') push(pickQuote(COMPLETE_QUOTES), 'success')
  else push('已重新打开', 'info')
}

function askRemove(id) {
  pendingRemoveId.value = id
  confirmOpen.value = true
}

function confirmRemove() {
  if (pendingRemoveId.value) {
    removeTask(pendingRemoveId.value)
    push('已移除，空间更清爽了', 'danger')
  }
  confirmOpen.value = false
  pendingRemoveId.value = null
}

function onProgress(id, value) {
  patchTask(id, { progress: value })
}

function goToday() {
  setPlanDate(todayStr())
}

function onExport() {
  downloadExport()
  push('已导出备份文件', 'success')
}

function onImport() {
  fileInput.value?.click()
}

async function onFileChange(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  const result = await importFromFile(file)
  if (!result.ok) {
    push(result.message || '导入失败', 'danger')
    return
  }
  push(`已导入 ${result.count} 条任务`, 'success')
}

function onDocClick(e) {
  if (!e.target.closest?.('.theme-wrap') && !e.target.closest?.('.data-wrap')) {
    themeOpen.value = false
  }
}

onMounted(() => document.addEventListener('click', onDocClick))
onUnmounted(() => document.removeEventListener('click', onDocClick))
</script>

<template>
  <div class="app-shell">
    <div class="bg-layer" aria-hidden="true" />

    <input
      ref="fileInput"
      class="file-hidden"
      type="file"
      accept="application/json,.json"
      @change="onFileChange"
    />

    <AppHeader
      v-model:theme-open="themeOpen"
      :keyword="filters.keyword"
      :plan-date="filters.planDate"
      :view="view"
      @update:keyword="filters.keyword = $event"
      @update:plan-date="setPlanDate"
      @update:view="view = $event"
      @shift-date="shiftPlanDate"
      @go-today="goToday"
      @create="openCreate"
      @members="openMembers"
      @export="onExport"
      @import="onImport"
    />

    <QuoteStrip />

    <main class="main">
      <Transition name="view" mode="out-in">
        <div v-if="view === 'tasks'" key="tasks" class="tasks-view">
          <DayProgress :stats="dayStats" />
          <QuickFilters
            :quick-view="filters.quickView"
            @update:quick-view="filters.quickView = $event"
          />
          <TaskList
            :tasks="filteredTasks"
            :view-date="filters.planDate"
            @toggle="onToggle"
            @edit="openEdit"
            @remove="askRemove"
            @progress="onProgress"
            @create="openCreate"
            @reorder="reorderTasks"
          />
        </div>
        <SmartScreen v-else key="screen" :data="dashboard" />
      </Transition>
    </main>

    <TaskForm
      :open="formOpen"
      :task="editing"
      :members="members"
      :default-plan-date="filters.planDate"
      @close="closeForm"
      @save="saveTask"
      @manage-members="openMembers"
    />

    <MembersForm
      :open="membersOpen"
      :members="members"
      :add-member="addMember"
      :rename-member="renameMember"
      :remove-member="removeMember"
      :move-member="moveMember"
      @close="membersOpen = false"
    />

    <ConfirmDialog
      :open="confirmOpen"
      title="删除任务"
      message="确定删除这条任务吗？删除后不可恢复。"
      confirm-text="删除"
      danger
      @close="confirmOpen = false; pendingRemoveId = null"
      @confirm="confirmRemove"
    />

    <ToastHost />
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  position: relative;
}

.bg-layer {
  position: fixed;
  inset: 0;
  z-index: -1;
  background: var(--pattern);
  transition: background 0.55s ease;
}

.file-hidden {
  display: none;
}

.main {
  width: min(1120px, calc(100% - 2rem));
  margin: 0 auto;
  padding: 0.85rem 0 3.5rem;
}

.tasks-view {
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}
</style>

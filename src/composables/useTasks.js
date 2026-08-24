import { computed, reactive, ref, watch } from 'vue'
import {
  DEFAULT_MEMBERS,
  PRIORITY_WEIGHT,
  addDays,
  belongsToDay,
  isDoneOnDay,
  isOverdue,
  todayStr,
  uid,
} from '../lib/constants'

const STORAGE_KEY = 'daily-todo-data-v2'
const SETTINGS_KEY = 'daily-todo-settings-v2'
const EXPORT_VERSION = 1

function seedTasks() {
  const today = todayStr()
  const yesterday = addDays(today, -1)
  const tomorrow = addDays(today, 1)
  const now = new Date().toISOString()

  const rows = [
    {
      title: '晨间站会同步',
      description: '每天固定，对齐进度与阻塞',
      status: 'todo',
      priority: 'medium',
      progress: 0,
      assignee: '张伟',
      dueDate: '',
      planDate: today,
      tags: ['会议'],
      recurring: true,
    },
    {
      title: '整理本周迭代需求清单',
      description: '对齐产品与设计，输出可执行条目',
      status: 'in_progress',
      priority: 'high',
      progress: 55,
      assignee: '张伟',
      dueDate: today,
      planDate: today,
      tags: ['文档', '会议'],
    },
    {
      title: '完成登录页视觉走查',
      description: '',
      status: 'todo',
      priority: 'medium',
      progress: 0,
      assignee: '李娜',
      dueDate: tomorrow,
      planDate: today,
      tags: ['设计'],
    },
    {
      title: '接口联调：任务进度上报',
      description: '联调 progress 与状态联动',
      status: 'in_progress',
      priority: 'urgent',
      progress: 30,
      assignee: '王强',
      dueDate: yesterday,
      planDate: today,
      tags: ['开发'],
    },
    {
      title: '写周报并同步进度',
      description: '',
      status: 'done',
      priority: 'low',
      progress: 100,
      assignee: '陈静',
      dueDate: today,
      planDate: today,
      tags: ['文档'],
    },
    {
      title: '昨日遗留：埋点验收',
      description: '',
      status: 'todo',
      priority: 'high',
      progress: 10,
      assignee: '赵磊',
      dueDate: yesterday,
      planDate: yesterday,
      tags: ['开发'],
    },
    {
      title: '设计评审纪要整理',
      description: '',
      status: 'done',
      priority: 'medium',
      progress: 100,
      assignee: '李娜',
      dueDate: yesterday,
      planDate: yesterday,
      tags: ['设计', '会议'],
    },
    {
      title: '明日演示稿初稿',
      description: '',
      status: 'todo',
      priority: 'high',
      progress: 0,
      assignee: '张伟',
      dueDate: tomorrow,
      planDate: tomorrow,
      tags: ['文档'],
    },
  ]

  return rows.map((row, i) => ({
    id: uid(),
    order: i,
    createdAt: now,
    updatedAt: now,
    recurring: false,
    lastDoneDate: '',
    ...row,
  }))
}

function migrateTasks(list) {
  return list.map((t, i) => ({
    ...t,
    order: typeof t.order === 'number' ? t.order : i,
    tags: Array.isArray(t.tags) ? t.tags : [],
    status: t.status === 'cancelled' ? 'todo' : t.status,
    recurring: Boolean(t.recurring),
    lastDoneDate: t.lastDoneDate || '',
    dueDate: t.recurring ? '' : t.dueDate || '',
  }))
}

function normalizeSettings(raw) {
  const members =
    Array.isArray(raw?.members) && raw.members.length ? raw.members : [...DEFAULT_MEMBERS]
  return {
    members,
    recurringSyncDate: raw?.recurringSyncDate || '',
  }
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length) return migrateTasks(parsed)
    }
  } catch {
    /* ignore */
  }
  return seedTasks()
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (raw) return normalizeSettings(JSON.parse(raw))
  } catch {
    /* ignore */
  }
  return normalizeSettings()
}

const tasks = ref(loadTasks())
const settings = reactive(loadSettings())

const filters = reactive({
  planDate: todayStr(),
  quickView: 'today',
  keyword: '',
})

function syncRecurringForToday() {
  const today = todayStr()
  if (settings.recurringSyncDate === today) return

  tasks.value = tasks.value.map((t) => {
    if (!t.recurring) return t
    if (t.lastDoneDate === today) return t
    if (t.status === 'todo' && t.progress === 0) return t
    return {
      ...t,
      status: 'todo',
      progress: 0,
      updatedAt: new Date().toISOString(),
    }
  })
  settings.recurringSyncDate = today
}

syncRecurringForToday()

watch(
  tasks,
  (val) => localStorage.setItem(STORAGE_KEY, JSON.stringify(val)),
  { deep: true },
)

watch(
  settings,
  (val) => localStorage.setItem(SETTINGS_KEY, JSON.stringify(val)),
  { deep: true },
)

export function useTasks() {
  const dayTasks = computed(() =>
    tasks.value
      .filter((t) => belongsToDay(t, filters.planDate))
      .slice()
      .sort((a, b) => {
        if (a.recurring !== b.recurring) return a.recurring ? -1 : 1
        return a.order - b.order
      }),
  )

  const dayStats = computed(() => {
    const list = dayTasks.value
    const date = filters.planDate
    const today = todayStr()
    const total = list.length
    const done = list.filter((t) => isDoneOnDay(t, date)).length
    const active = list.filter((t) => {
      if (isDoneOnDay(t, date)) return false
      if (t.recurring) return date === today && t.status === 'in_progress'
      return t.status === 'in_progress'
    }).length
    const todo = total - done - active
    const rate = total ? Math.round((done / total) * 100) : 0
    const avg = total
      ? Math.round(
          list.reduce((s, t) => {
            if (t.recurring) {
              if (isDoneOnDay(t, date)) return s + 100
              return s + (date === today ? t.progress : 0)
            }
            return s + t.progress
          }, 0) / total,
        )
      : 0
    const overdue = list.filter((t) => isOverdue(t)).length
    return { total, done, active, todo, rate, avg, overdue }
  })

  const filteredTasks = computed(() => {
    let list = [...tasks.value]

    if (filters.quickView === 'today') {
      list = list.filter((t) => belongsToDay(t, filters.planDate))
    } else if (filters.quickView === 'recurring') {
      list = list.filter((t) => t.recurring)
    } else if (filters.quickView === 'in_progress') {
      list = list.filter((t) => t.status === 'in_progress')
    } else if (filters.quickView === 'done') {
      list = list.filter((t) => t.status === 'done')
    } else if (filters.quickView === 'overdue') {
      list = list.filter((t) => isOverdue(t))
    }

    const kw = filters.keyword.trim().toLowerCase()
    if (kw) {
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(kw) ||
          (t.description || '').toLowerCase().includes(kw) ||
          t.assignee.toLowerCase().includes(kw),
      )
    }

    return list.sort((a, b) => {
      if (filters.quickView === 'today' && a.recurring !== b.recurring) {
        return a.recurring ? -1 : 1
      }
      return a.order - b.order
    })
  })

  const members = computed(() => settings.members.filter(Boolean))

  const assignees = computed(() => {
    const set = new Set([...settings.members, ...tasks.value.map((t) => t.assignee)])
    return [...set].filter(Boolean)
  })

  const dashboard = computed(() => {
    const all = tasks.value
    const today = todayStr()
    const total = all.length
    const done = all.filter((t) => t.status === 'done').length
    const active = all.filter((t) => t.status === 'in_progress').length
    const todo = all.filter((t) => t.status === 'todo').length
    const overdue = all.filter((t) => isOverdue(t)).length
    const recurring = all.filter((t) => t.recurring).length
    const rate = total ? Math.round((done / total) * 100) : 0
    const avg = total ? Math.round(all.reduce((s, t) => s + t.progress, 0) / total) : 0

    const byAssignee = members.value
      .map((name) => {
        const mine = all.filter((t) => t.assignee === name)
        const d = mine.filter((t) => t.status === 'done').length
        return {
          name,
          total: mine.length,
          done: d,
          active: mine.filter((t) => t.status === 'in_progress').length,
          rate: mine.length ? Math.round((d / mine.length) * 100) : 0,
          avg: mine.length
            ? Math.round(mine.reduce((s, t) => s + t.progress, 0) / mine.length)
            : 0,
        }
      })
      .filter((r) => r.total > 0)
      .sort((a, b) => b.total - a.total)

    const byPriority = Object.keys(PRIORITY_WEIGHT).map((key) => ({
      key,
      count: all.filter((t) => t.priority === key).length,
    }))

    const byStatus = [
      { key: 'todo', label: '待办', count: todo },
      { key: 'in_progress', label: '进行中', count: active },
      { key: 'done', label: '已完成', count: done },
    ]

    const trend = Array.from({ length: 7 }, (_, i) => {
      const date = addDays(today, i - 6)
      const day = all.filter((t) => belongsToDay(t, date))
      const d = day.filter((t) => isDoneOnDay(t, date)).length
      return {
        date,
        label: formatShort(date),
        total: day.length,
        done: d,
        rate: day.length ? Math.round((d / day.length) * 100) : 0,
      }
    })

    const todayFocus = all
      .filter((t) => belongsToDay(t, today) && !isDoneOnDay(t, today))
      .sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority])
      .slice(0, 5)

    return {
      total,
      done,
      active,
      todo,
      overdue,
      recurring,
      rate,
      avg,
      byAssignee,
      byPriority,
      byStatus,
      trend,
      todayFocus,
    }
  })

  function formatShort(iso) {
    const [, m, d] = iso.split('-')
    return `${Number(m)}/${Number(d)}`
  }

  function nextOrder() {
    if (!tasks.value.length) return 0
    return Math.max(...tasks.value.map((t) => t.order)) + 1
  }

  function normalizeTask(payload, existing) {
    const now = new Date().toISOString()
    const recurring = Boolean(payload.recurring)
    let status = payload.status
    let progress = Math.min(100, Math.max(0, Number(payload.progress) || 0))

    if (status === 'done') progress = 100
    else if (progress === 100) status = 'done'
    else if (progress > 0 && status === 'todo') status = 'in_progress'

    const lastDoneDate =
      status === 'done'
        ? payload.lastDoneDate || existing?.lastDoneDate || todayStr()
        : ''

    return {
      id: existing?.id || uid(),
      order: existing?.order ?? nextOrder(),
      title: payload.title.trim(),
      description: (payload.description || '').trim(),
      status,
      priority: payload.priority || 'medium',
      progress,
      assignee: payload.assignee || settings.members[0] || '未分配',
      dueDate: '',
      planDate: recurring ? todayStr() : payload.planDate || todayStr(),
      tags: Array.isArray(payload.tags) ? payload.tags : [],
      recurring,
      lastDoneDate,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    }
  }

  function addTask(payload) {
    const task = normalizeTask(payload)
    tasks.value = [task, ...tasks.value]
    reindexOrders()
    return task
  }

  function updateTask(id, payload) {
    const existing = tasks.value.find((t) => t.id === id)
    if (!existing) return
    const next = normalizeTask(payload, existing)
    tasks.value = tasks.value.map((t) => (t.id === id ? next : t))
    return next
  }

  function patchTask(id, patch) {
    const task = tasks.value.find((t) => t.id === id)
    if (!task) return
    return updateTask(id, { ...task, ...patch })
  }

  function toggleDone(id, date = filters.planDate) {
    const task = tasks.value.find((t) => t.id === id)
    if (!task) return null
    const day = date || todayStr()

    if (task.recurring) {
      if (task.lastDoneDate === day) {
        patchTask(id, { status: 'todo', progress: 0, lastDoneDate: '' })
        return 'undone'
      }
      patchTask(id, { status: 'done', progress: 100, lastDoneDate: day })
      return 'done'
    }

    if (task.status === 'done') {
      patchTask(id, { status: 'todo', progress: 0, lastDoneDate: '' })
      return 'undone'
    }
    patchTask(id, {
      status: 'done',
      progress: 100,
      lastDoneDate: day,
    })
    return 'done'
  }

  function removeTask(id) {
    tasks.value = tasks.value.filter((t) => t.id !== id)
    reindexOrders()
  }

  function reindexOrders() {
    const sorted = [...tasks.value].sort((a, b) => a.order - b.order)
    sorted.forEach((t, i) => {
      t.order = i
    })
    tasks.value = sorted
  }

  function reorderTasks(orderedIds) {
    const map = new Map(tasks.value.map((t) => [t.id, t]))
    const idSet = new Set(orderedIds)
    const full = [...tasks.value].sort((a, b) => a.order - b.order)
    const next = []
    let cursor = 0
    const now = new Date().toISOString()

    for (const item of full) {
      if (idSet.has(item.id)) {
        const id = orderedIds[cursor++]
        const t = map.get(id)
        if (t) next.push({ ...t, updatedAt: now })
      } else {
        next.push(item)
      }
    }

    tasks.value = next.map((t, i) => ({ ...t, order: i }))
  }

  function shiftPlanDate(delta) {
    filters.planDate = addDays(filters.planDate, delta)
    filters.quickView = 'today'
  }

  function setPlanDate(date) {
    filters.planDate = date
    filters.quickView = 'today'
  }

  function addMember(name) {
    const trimmed = name.trim()
    if (!trimmed) return { ok: false, message: '请输入姓名' }
    if (settings.members.includes(trimmed)) return { ok: false, message: '已存在该负责人' }
    settings.members = [...settings.members, trimmed]
    return { ok: true }
  }

  function renameMember(index, name) {
    const trimmed = name.trim()
    if (!trimmed) return { ok: false, message: '请输入姓名' }
    if (index < 0 || index >= settings.members.length) return { ok: false, message: '无效项' }
    const old = settings.members[index]
    if (settings.members.some((m, i) => i !== index && m === trimmed)) {
      return { ok: false, message: '已存在该负责人' }
    }
    settings.members = settings.members.map((m, i) => (i === index ? trimmed : m))
    if (old !== trimmed) {
      tasks.value = tasks.value.map((t) =>
        t.assignee === old ? { ...t, assignee: trimmed, updatedAt: new Date().toISOString() } : t,
      )
    }
    return { ok: true }
  }

  function removeMember(index) {
    if (settings.members.length <= 1) {
      return { ok: false, message: '至少保留一位负责人' }
    }
    if (index < 0 || index >= settings.members.length) return { ok: false, message: '无效项' }
    const removed = settings.members[index]
    const fallback = settings.members.find((_, i) => i !== index)
    settings.members = settings.members.filter((_, i) => i !== index)
    tasks.value = tasks.value.map((t) =>
      t.assignee === removed
        ? { ...t, assignee: fallback, updatedAt: new Date().toISOString() }
        : t,
    )
    return { ok: true }
  }

  function moveMember(index, delta) {
    const next = index + delta
    if (next < 0 || next >= settings.members.length) return
    const list = [...settings.members]
    const [item] = list.splice(index, 1)
    list.splice(next, 0, item)
    settings.members = list
  }

  function exportData() {
    return {
      app: 'daily-todo',
      version: EXPORT_VERSION,
      exportedAt: new Date().toISOString(),
      tasks: tasks.value,
      settings: {
        members: [...settings.members],
        recurringSyncDate: settings.recurringSyncDate,
      },
    }
  }

  function importData(payload) {
    if (!payload || typeof payload !== 'object') {
      return { ok: false, message: '文件格式不正确' }
    }
    const list = Array.isArray(payload.tasks)
      ? payload.tasks
      : Array.isArray(payload)
        ? payload
        : null
    if (!list) return { ok: false, message: '未找到任务数据' }

    tasks.value = migrateTasks(list)
    if (payload.settings) Object.assign(settings, normalizeSettings(payload.settings))
    syncRecurringForToday()
    return { ok: true, count: tasks.value.length }
  }

  function downloadExport() {
    const data = exportData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const day = todayStr()
    a.href = url
    a.download = `日进备份-${day}.json`
    a.click()
    URL.revokeObjectURL(url)
    return data
  }

  function importFromFile(file) {
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ''))
          resolve(importData(parsed))
        } catch {
          resolve({ ok: false, message: '无法解析 JSON 文件' })
        }
      }
      reader.onerror = () => resolve({ ok: false, message: '读取文件失败' })
      reader.readAsText(file, 'utf-8')
    })
  }

  return {
    tasks,
    settings,
    filters,
    dayTasks,
    dayStats,
    filteredTasks,
    members,
    assignees,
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
    exportData,
    importData,
    downloadExport,
    importFromFile,
  }
}

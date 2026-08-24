export const STATUS_OPTIONS = [
  { value: 'todo', label: '待办' },
  { value: 'in_progress', label: '进行中' },
  { value: 'done', label: '已完成' },
]

export const PRIORITY_OPTIONS = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'urgent', label: '紧急' },
]

export const PRIORITY_WEIGHT = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
}

export const TAG_OPTIONS = ['开发', '设计', '会议', '文档']

export const DEFAULT_MEMBERS = ['张伟', '李娜', '王强', '陈静', '赵磊']

export const THEMES = [
  { id: 'light', label: '松风', swatch: '#1f7a5c' },
  { id: 'dark', label: '夜岚', swatch: '#3dba8b' },
  { id: 'ocean', label: '海雾', swatch: '#0d8a9a' },
  { id: 'ink', label: '水墨', swatch: '#2c3a4a' },
  { id: 'matcha', label: '抹茶', swatch: '#6b8f71' },
  { id: 'aurora', label: '极光', swatch: '#3d8b9a' },
  { id: 'dusk', label: '暮色', swatch: '#8b6b8a' },
  { id: 'porcelain', label: '青瓷', swatch: '#4a7c74' },
]

export const QUICK_VIEWS = [
  { id: 'today', label: '今日' },
  { id: 'recurring', label: '常态' },
  { id: 'in_progress', label: '进行中' },
  { id: 'done', label: '已完成' },
  { id: 'overdue', label: '逾期' },
]

export const MOTIVATIONS = [
  '一小步，也是向前。',
  '完成比完美更重要。',
  '今天的你，正在成为更好的自己。',
  '专注当下，进度会说话。',
  '慢一点也没关系，别停下。',
  '把复杂拆开，世界会变简单。',
  '你已经走在路上了。',
  '做得好。继续保持这份节奏。',
  '清清爽爽做完一件，再迎下一件。',
  '行动是最好的激励。',
  '留白也是进度的一部分。',
  '轻装上阵，优雅收工。',
]

export const COMPLETE_QUOTES = [
  '漂亮，又拿下一座小山。',
  '完成的感觉，值得细品。',
  '这一下，很干净。',
  '节奏在线，继续。',
  '收工这一笔，写得漂亮。',
]

export function todayStr(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addDays(base, delta) {
  const d = new Date(base + 'T12:00:00')
  d.setDate(d.getDate() + delta)
  return todayStr(d)
}

export function formatDisplayDate(iso) {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  return `${Number(m)}月${Number(d)}日`
}

export function isOverdue(task) {
  if (task.recurring || !task.dueDate || task.status === 'done') return false
  return task.dueDate < todayStr()
}

/** 任务在指定日期是否算已完成（常态化按日独立） */
export function isDoneOnDay(task, date) {
  if (task.recurring) return task.lastDoneDate === date
  return task.status === 'done'
}

/** 任务是否应出现在某天的列表中 */
export function belongsToDay(task, date) {
  if (task.recurring) return true
  // 已完成：只出现在完成当天
  if (task.status === 'done') {
    return (task.lastDoneDate || task.planDate) === date
  }
  // 未完成：从所属日起自动延续，直到完成为止
  return Boolean(task.planDate) && task.planDate <= date
}

export function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function statusLabel(value) {
  return STATUS_OPTIONS.find((s) => s.value === value)?.label ?? value
}

export function priorityLabel(value) {
  return PRIORITY_OPTIONS.find((p) => p.value === value)?.label ?? value
}

export function pickQuote(list = MOTIVATIONS) {
  return list[Math.floor(Math.random() * list.length)]
}

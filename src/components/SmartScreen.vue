<script setup>
import { computed } from 'vue'
import { priorityLabel } from '../lib/constants'
import { useQuote } from '../composables/useQuote'

const props = defineProps({
  data: { type: Object, required: true },
})

const { quote: heroQuote } = useQuote(12000)

const maxTrend = computed(() => Math.max(1, ...props.data.trend.map((d) => d.total)))
const maxAssignee = computed(() =>
  Math.max(1, ...props.data.byAssignee.map((a) => a.total), 1),
)
const statusTotal = computed(() => Math.max(1, props.data.total))
const priorityMax = computed(() =>
  Math.max(1, ...props.data.byPriority.map((p) => p.count), 1),
)
</script>

<template>
  <section class="screen view-enter-active">
    <header class="hero">
      <div>
        <p class="eyebrow">智慧大屏 · 实时联动</p>
        <h2>工作全景</h2>
        <Transition name="fade" mode="out-in">
          <p :key="heroQuote" class="quote">{{ heroQuote }}</p>
        </Transition>
      </div>
      <div class="hero-stats">
        <div class="hero-stat">
          <strong>{{ data.rate }}%</strong>
          <span>总完成率</span>
        </div>
        <div class="hero-stat">
          <strong>{{ data.avg }}%</strong>
          <span>平均进度</span>
        </div>
      </div>
    </header>

    <div class="kpi-row anim-stagger">
      <article class="kpi">
        <span class="label">全部任务</span>
        <strong>{{ data.total }}</strong>
      </article>
      <article class="kpi">
        <span class="label">进行中</span>
        <strong class="accent">{{ data.active }}</strong>
      </article>
      <article class="kpi">
        <span class="label">已完成</span>
        <strong class="success">{{ data.done }}</strong>
      </article>
      <article class="kpi">
        <span class="label">逾期</span>
        <strong class="danger">{{ data.overdue }}</strong>
      </article>
      <article class="kpi">
        <span class="label">常态任务</span>
        <strong>{{ data.recurring || 0 }}</strong>
      </article>
    </div>

    <div class="grid">
      <article class="panel">
        <h3>近 7 日任务量</h3>
        <div class="bars">
          <div v-for="d in data.trend" :key="d.date" class="bar-col">
            <div class="bar-track" :title="`${d.done}/${d.total}`">
              <div class="bar-stack" :style="{ height: `${Math.max((d.total / maxTrend) * 100, d.total ? 8 : 0)}%` }">
                <div
                  class="bar-done"
                  :style="{ height: d.total ? `${(d.done / d.total) * 100}%` : '0%' }"
                />
              </div>
            </div>
            <span>{{ d.label }}</span>
          </div>
        </div>
      </article>

      <article class="panel">
        <h3>状态分布</h3>
        <div class="status-list">
          <div v-for="s in data.byStatus" :key="s.key" class="status-row">
            <div class="status-meta">
              <span>{{ s.label }}</span>
              <strong>{{ s.count }}</strong>
            </div>
            <div class="status-track">
              <div
                class="status-fill"
                :class="s.key"
                :style="{ width: `${(s.count / statusTotal) * 100}%` }"
              />
            </div>
          </div>
        </div>
      </article>

      <article class="panel">
        <h3>负责人负荷</h3>
        <div v-if="data.byAssignee.length" class="assignee-list">
          <div v-for="a in data.byAssignee" :key="a.name" class="assignee-row">
            <div class="assignee-head">
              <span class="avatar">{{ a.name.slice(0, 1) }}</span>
              <div>
                <strong>{{ a.name }}</strong>
                <p>{{ a.done }}/{{ a.total }} · 均进度 {{ a.avg }}%</p>
              </div>
              <span class="rate">{{ a.rate }}%</span>
            </div>
            <div class="load-track">
              <div class="load-fill" :style="{ width: `${(a.total / maxAssignee) * 100}%` }" />
            </div>
          </div>
        </div>
        <p v-else class="empty-note">暂无负责人数据</p>
      </article>

      <article class="panel">
        <h3>优先级结构</h3>
        <div class="priority-list">
          <div v-for="p in data.byPriority" :key="p.key" class="priority-row" :class="`priority-${p.key}`">
            <span class="dot" />
            <span class="name">{{ priorityLabel(p.key) }}</span>
            <div class="p-track">
              <div class="p-fill" :style="{ width: `${(p.count / priorityMax) * 100}%` }" />
            </div>
            <strong>{{ p.count }}</strong>
          </div>
        </div>
      </article>

      <article class="panel focus-panel">
        <h3>今日焦点</h3>
        <ul v-if="data.todayFocus.length" class="focus-list">
          <li v-for="t in data.todayFocus" :key="t.id">
            <span class="dot" :class="`priority-${t.priority}`" />
            <div>
              <strong>{{ t.title }}</strong>
              <p>{{ t.assignee }} · {{ t.progress }}%</p>
            </div>
          </li>
        </ul>
        <p v-else class="empty-note">今日事项已清空，给自己一点掌声。</p>
      </article>
    </div>
  </section>
</template>

<style scoped>
.screen {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.hero {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1.5rem;
  flex-wrap: wrap;
  padding: 1.35rem 1.5rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  backdrop-filter: blur(12px);
}

.eyebrow {
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-faint);
  margin-bottom: 0.35rem;
}

.hero h2 {
  font-family: var(--font-display);
  font-size: 1.85rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.quote {
  margin-top: 0.45rem;
  font-family: var(--font-display);
  font-size: 0.95rem;
  color: var(--text-soft);
  letter-spacing: 0.03em;
}

.hero-stats {
  display: flex;
  gap: 1.5rem;
}

.hero-stat {
  text-align: right;
}

.hero-stat strong {
  display: block;
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 600;
  color: var(--accent);
  line-height: 1;
}

.hero-stat span {
  font-size: 0.75rem;
  color: var(--text-soft);
}

.kpi-row {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.75rem;
}

.kpi {
  padding: 1rem 1.1rem;
  background: var(--surface-solid);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  transition: transform 0.35s var(--ease-spring);
}

.kpi:hover {
  transform: translateY(-3px) scale(1.01);
}

.kpi .label {
  font-size: 0.74rem;
  color: var(--text-soft);
}

.kpi strong {
  display: block;
  margin-top: 0.25rem;
  font-family: var(--font-display);
  font-size: 1.7rem;
  font-weight: 600;
}

.kpi .accent {
  color: var(--accent);
}
.kpi .success {
  color: var(--success);
}
.kpi .danger {
  color: var(--danger);
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
}

.panel {
  padding: 1.15rem 1.2rem;
  background: var(--surface-solid);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  transition: transform 0.35s var(--ease-spring);
}

.panel:hover {
  transform: translateY(-2px);
}

.panel h3 {
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 600;
  margin-bottom: 1rem;
}

.bars {
  display: flex;
  align-items: flex-end;
  gap: 0.55rem;
  height: 140px;
}

.bar-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  height: 100%;
}

.bar-track {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.bar-stack {
  width: 14px;
  border-radius: 8px 8px 3px 3px;
  background: var(--accent-soft);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  overflow: hidden;
  transition: height 0.7s var(--ease-spring);
}

.bar-done {
  width: 100%;
  background: var(--accent);
  border-radius: 3px 3px 0 0;
  transition: height 0.7s var(--ease-spring);
  min-height: 0;
}

.bar-col span {
  font-size: 0.68rem;
  color: var(--text-faint);
}

.status-list,
.assignee-list,
.priority-list {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.status-meta,
.assignee-head,
.priority-row {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.status-meta {
  justify-content: space-between;
  margin-bottom: 0.35rem;
  font-size: 0.85rem;
}

.status-track,
.load-track,
.p-track {
  height: 7px;
  border-radius: 999px;
  background: var(--ring-track);
  overflow: hidden;
}

.status-fill,
.load-fill,
.p-fill {
  height: 100%;
  border-radius: inherit;
  transition: width 0.7s var(--ease-spring);
}

.status-fill.todo {
  background: var(--text-faint);
}
.status-fill.in_progress {
  background: var(--accent);
}
.status-fill.done {
  background: var(--success);
}

.assignee-head {
  margin-bottom: 0.4rem;
}

.assignee-head .avatar {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-size: 0.75rem;
  font-weight: 700;
  background: var(--accent-soft);
  color: var(--accent);
}

.assignee-head strong {
  font-size: 0.9rem;
}

.assignee-head p {
  font-size: 0.72rem;
  color: var(--text-faint);
}

.assignee-head .rate {
  margin-left: auto;
  font-weight: 700;
  color: var(--accent);
}

.load-fill {
  background: linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 50%, var(--info)));
}

.priority-row .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--p-color);
  flex-shrink: 0;
}

.priority-row .name {
  width: 2.5rem;
  font-size: 0.82rem;
}

.priority-row .p-track {
  flex: 1;
}

.p-fill {
  background: var(--p-color);
}

.priority-row strong {
  width: 1.5rem;
  text-align: right;
  font-size: 0.85rem;
}

.focus-panel {
  grid-column: 1 / -1;
}

.focus-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 0.65rem;
}

.focus-list li {
  display: flex;
  gap: 0.65rem;
  padding: 0.75rem 0.85rem;
  background: var(--bg-elevated);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  transition: transform 0.3s var(--ease-spring);
}

.focus-list li:hover {
  transform: translateY(-2px);
}

.focus-list .dot {
  width: 8px;
  height: 8px;
  margin-top: 0.4rem;
  border-radius: 50%;
  background: var(--p-color, var(--accent));
  flex-shrink: 0;
}

.focus-list strong {
  font-size: 0.9rem;
}

.focus-list p {
  font-size: 0.75rem;
  color: var(--text-faint);
  margin-top: 0.15rem;
}

.empty-note {
  font-size: 0.88rem;
  color: var(--text-soft);
  padding: 0.5rem 0;
}

@media (max-width: 900px) {
  .kpi-row,
  .grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 560px) {
  .kpi-row,
  .grid {
    grid-template-columns: 1fr;
  }
  .focus-panel {
    grid-column: auto;
  }
}
</style>

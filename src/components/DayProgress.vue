<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  stats: { type: Object, required: true },
})

const displayRate = ref(0)
const displayAvg = ref(0)
const size = 100
const stroke = 7
const radius = (size - stroke) / 2
const circumference = 2 * Math.PI * radius
const dashOffset = computed(() => circumference * (1 - displayRate.value / 100))

watch(
  () => [props.stats.rate, props.stats.avg],
  ([rate, avg]) => {
    const startRate = displayRate.value
    const startAvg = displayAvg.value
    const start = performance.now()
    const dur = 750
    function tick(now) {
      const t = Math.min(1, (now - start) / dur)
      const eased = 1 - Math.pow(1 - t, 3)
      displayRate.value = Math.round(startRate + (rate - startRate) * eased)
      displayAvg.value = Math.round(startAvg + (avg - startAvg) * eased)
      if (t < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  },
  { immediate: true },
)
</script>

<template>
  <section class="progress-panel anim-fade-up" style="animation-delay: 0.12s">
    <div class="ring-block">
      <svg class="ring" :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`">
        <circle class="track" :cx="size / 2" :cy="size / 2" :r="radius" fill="none" :stroke-width="stroke" />
        <circle
          class="meter"
          :cx="size / 2"
          :cy="size / 2"
          :r="radius"
          fill="none"
          :stroke-width="stroke"
          stroke-linecap="round"
          :stroke-dasharray="circumference"
          :stroke-dashoffset="dashOffset"
          :transform="`rotate(-90 ${size / 2} ${size / 2})`"
        />
      </svg>
      <div class="ring-label">
        <strong>{{ stats.total ? `${displayRate}%` : '—' }}</strong>
        <span>完成</span>
      </div>
    </div>

    <div class="stats anim-stagger">
      <div class="stat">
        <span class="stat-value">{{ stats.total }}</span>
        <span class="stat-label">今日任务</span>
      </div>
      <div class="stat">
        <span class="stat-value accent">{{ stats.active }}</span>
        <span class="stat-label">进行中</span>
      </div>
      <div class="stat">
        <span class="stat-value success">{{ stats.done }}</span>
        <span class="stat-label">已完成</span>
      </div>
      <div class="stat">
        <div class="avg-bar-wrap">
          <div class="avg-bar" :style="{ width: `${displayAvg}%` }" />
        </div>
        <span class="stat-value subtle">{{ stats.total ? `${displayAvg}%` : '—' }}</span>
        <span class="stat-label">平均进度</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.progress-panel {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 1.1rem 1.35rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  backdrop-filter: blur(12px);
  transition: transform 0.35s var(--ease-spring);
}

.progress-panel:hover {
  transform: translateY(-2px);
}

.ring-block {
  position: relative;
  flex-shrink: 0;
  width: 100px;
  height: 100px;
}

.track {
  stroke: var(--ring-track);
}
.meter {
  stroke: var(--accent);
  filter: drop-shadow(0 0 8px color-mix(in srgb, var(--accent) 35%, transparent));
}

.ring-label {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.ring-label strong {
  font-family: var(--font-display);
  font-size: 1.4rem;
  font-weight: 600;
  line-height: 1;
}

.ring-label span {
  font-size: 0.68rem;
  color: var(--text-soft);
  margin-top: 0.2rem;
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.85rem;
  flex: 1;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
}

.stat-value {
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.1;
}
.stat-value.accent {
  color: var(--accent);
}
.stat-value.success {
  color: var(--success);
}
.stat-value.subtle {
  font-size: 1.15rem;
}
.stat-label {
  font-size: 0.74rem;
  color: var(--text-soft);
}

.avg-bar-wrap {
  height: 4px;
  border-radius: 999px;
  background: var(--ring-track);
  overflow: hidden;
  margin-bottom: 0.3rem;
}
.avg-bar {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 55%, var(--info)));
  transition: width 0.7s var(--ease-out);
}

@media (max-width: 800px) {
  .progress-panel {
    flex-direction: column;
  }
  .stats {
    grid-template-columns: repeat(2, 1fr);
    width: 100%;
  }
}
</style>

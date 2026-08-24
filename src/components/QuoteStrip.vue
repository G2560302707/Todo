<script setup>
import { useQuote } from '../composables/useQuote'

const { quote } = useQuote(9000)
</script>

<template>
  <div class="quote-strip anim-fade-up" style="animation-delay: 0.06s">
    <span class="mark" aria-hidden="true">「</span>
    <Transition name="fade" mode="out-in">
      <p :key="quote" class="text">{{ quote }}</p>
    </Transition>
    <span class="mark end" aria-hidden="true">」</span>
  </div>
</template>

<style scoped>
.quote-strip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: 0.35rem 1rem 0.15rem;
  min-height: 2rem;
}

.mark {
  font-family: var(--font-display);
  font-size: 1.1rem;
  color: color-mix(in srgb, var(--accent) 55%, var(--text-faint));
  line-height: 1;
  opacity: 0.7;
}

.mark.end {
  align-self: flex-end;
}

.text {
  font-family: var(--font-display);
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--text-soft);
  letter-spacing: 0.04em;
  text-align: center;
}
</style>

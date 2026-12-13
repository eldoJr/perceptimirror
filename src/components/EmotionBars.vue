<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { animate } from 'motion'
import { useSession } from '../stores/session'
import { EMOTIONS } from '../ml/types'

const s = useSession()
const fills = ref<HTMLElement[]>([])
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

function paint() {
  const p = s.prediction?.probs
  EMOTIONS.forEach((e, i) => {
    const el = fills.value[i]
    if (!el) return
    const v = p ? p[e] : 0
    animate(el, { transform: `scaleX(${v})` }, { duration: reduce ? 0 : 0.22, ease: 'easeOut' })
  })
}
onMounted(paint)
watch(() => s.prediction, paint)
</script>

<template>
  <section class="panel" aria-label="Expression scores">
    <h2>Expression scores</h2>
    <ul>
      <li v-for="(e, i) in EMOTIONS" :key="e" :class="{ top: s.prediction?.label === e }">
        <span class="name">{{ e }}</span>
        <span class="track"><span :ref="(el) => (fills[i] = el as HTMLElement)" class="fill" /></span>
        <span class="val">{{ s.prediction ? (s.prediction.probs[e] * 100).toFixed(0) : '–' }}</span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 7px; }
li { display: grid; grid-template-columns: 72px 1fr 28px; align-items: center; gap: 10px; color: var(--muted); }
li.top { color: var(--text); }
.name { text-transform: capitalize; }
.track { height: 4px; border-radius: 2px; background: var(--surface-2); overflow: hidden; }
.fill { display: block; height: 100%; background: var(--border-strong); transform-origin: left; transform: scaleX(0); transition: background .2s; }
li.top .fill { background: var(--accent); }
.val { text-align: right; font: 11.5px var(--mono); }
</style>

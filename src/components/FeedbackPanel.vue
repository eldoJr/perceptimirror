<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useSession } from '../stores/session'
import { useFeedback } from '../stores/feedback'
import { EMOTIONS, type Emotion } from '../ml/types'

const s = useSession()
const fb = useFeedback()
const picked = ref<Emotion | null>(null)
const flash = ref('')
onMounted(() => fb.load())

async function save() {
  const p = s.prediction
  if (!p || !picked.value) return
  await fb.add({ predicted: p.label, corrected: picked.value, probs: { ...p.probs } }, s.saveCrops ? p.crop : undefined)
  flash.value = 'Saved'
  picked.value = null
  setTimeout(() => (flash.value = ''), 1200)
}
</script>

<template>
  <section class="panel" aria-label="Corrections">
    <h2>Correct the model</h2>
    <p v-if="!s.feedbackOptIn" class="muted">Turn on “Allow feedback” to save corrections.</p>
    <template v-else>
      <p class="muted">What does this expression look like to you?</p>
      <div class="chips" role="radiogroup" aria-label="Correct label">
        <button
          v-for="e in EMOTIONS" :key="e" class="chip" role="radio" :aria-checked="picked === e"
          :class="{ on: picked === e }" :disabled="!s.prediction" @click="picked = e"
        >{{ e }}</button>
      </div>
      <div class="actions">
        <button class="btn primary" :disabled="!s.prediction || !picked" @click="save">Save correction</button>
        <span class="flash" aria-live="polite">{{ flash }}</span>
      </div>
    </template>

    <div class="log">
      <div class="logHead">
        <span class="muted">{{ fb.items.length }} saved locally</span>
        <span class="gap">
          <button class="btn ghost" :disabled="!fb.items.length" @click="fb.exportJson()">Export JSON</button>
          <button class="btn ghost" :disabled="!fb.items.length" @click="fb.clear()">Delete all</button>
        </span>
      </div>
      <ul v-if="fb.items.length">
        <li v-for="r in fb.items.slice(0, 5)" :key="r.id">
          <span>{{ r.predicted }} → <b>{{ r.corrected }}</b></span>
          <button class="x" aria-label="Delete entry" @click="fb.remove(r.id!)">×</button>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.muted { color: var(--muted); font-size: 12px; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0; }
.chip { height: 24px; padding: 0 9px; border-radius: 999px; border: 1px solid var(--border-strong); background: transparent; cursor: pointer; text-transform: capitalize; font-size: 12px; transition: all .15s; }
.chip:hover:not(:disabled) { border-color: #4a515c; }
.chip.on { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
.chip:disabled { opacity: .4; cursor: not-allowed; }
.actions { display: flex; align-items: center; gap: 10px; }
.flash { color: var(--accent); font-size: 12px; }
.log { margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--border); }
.logHead { display: flex; justify-content: space-between; align-items: center; }
.gap { display: flex; gap: 6px; }
.gap .btn { height: 24px; padding: 0 8px; font-size: 12px; }
ul { list-style: none; margin: 8px 0 0; padding: 0; font-size: 12px; color: var(--muted); }
li { display: flex; justify-content: space-between; align-items: center; padding: 3px 0; text-transform: capitalize; }
li b { color: var(--text); font-weight: 500; }
.x { background: none; border: 0; color: var(--muted); cursor: pointer; font-size: 15px; line-height: 1; }
.x:hover { color: var(--danger); }
</style>

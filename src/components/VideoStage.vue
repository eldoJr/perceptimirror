<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useSession } from '../stores/session'
import { startPipeline, stopPipeline } from '../ml/pipeline'

const s = useSession()
const video = ref<HTMLVideoElement>()

const active = computed(() => s.status === 'running' || s.status === 'loading')

function toggle() {
  if (!video.value) return
  if (active.value) stopPipeline(video.value)
  else startPipeline(video.value)
}
onBeforeUnmount(() => stopPipeline(video.value))

// Overlay box in % of the (mirrored) frame.
const boxStyle = computed(() => {
  const p = s.prediction
  const v = video.value
  if (!p || !v || !v.videoWidth) return { opacity: 0 }
  const W = v.videoWidth, H = v.videoHeight
  const { x, y, w, h } = p.box
  return {
    opacity: 1,
    left: `${((W - x - w) / W) * 100}%`,
    top: `${(y / H) * 100}%`,
    width: `${(w / W) * 100}%`,
    height: `${(h / H) * 100}%`,
  }
})

const stateText = computed(() => ({ idle: 'Camera off', loading: 'Loading models…', running: '', error: s.error })[s.status])
defineExpose({ el: video })
</script>

<template>
  <section class="stage panel" aria-label="Camera preview">
    <div class="frame">
      <video ref="video" muted playsinline :class="{ blur: s.blurPreview, hidden: s.status !== 'running' }" />
      <div class="box" :style="boxStyle">
        <span v-if="s.prediction" class="tag">{{ s.prediction.label }}</span>
      </div>
      <div v-if="s.status !== 'running'" class="empty" :class="{ err: s.status === 'error' }">
        <p>{{ stateText }}</p>
        <p v-if="s.status === 'idle'" class="sub">Frames are processed in this tab only. Nothing is uploaded.</p>
      </div>
    </div>
    <div class="bar">
      <button class="btn" :class="{ primary: !active }" @click="toggle">
        {{ active ? 'Stop camera' : 'Start camera' }}
      </button>
      <span class="meta" v-if="s.status === 'running'">
        {{ s.backend === 'webgpu' ? 'WebGPU' : 'WASM' }} · {{ s.fps }} fps<template v-if="s.prediction"> · {{ s.prediction.latencyMs.toFixed(0) }} ms</template>
      </span>
    </div>
  </section>
</template>

<style scoped>
.stage { padding: 8px; display: flex; flex-direction: column; gap: 8px; }
.frame { position: relative; aspect-ratio: 4 / 3; border-radius: 6px; overflow: hidden; background: #07080a; }
video { width: 100%; height: 100%; object-fit: cover; transform: scaleX(-1); transition: filter .25s; }
video.hidden { visibility: hidden; }
video.blur { filter: blur(28px) saturate(.8); }
.box { position: absolute; border: 1px solid var(--accent); border-radius: 6px; transition: all .12s linear, opacity .2s; pointer-events: none; }
.tag { position: absolute; left: -1px; top: -20px; background: var(--accent); color: var(--accent-ink); font: 600 11px/18px var(--font); padding: 0 6px; border-radius: 4px 4px 4px 0; text-transform: capitalize; }
.empty { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; gap: 4px; color: var(--muted); padding: 16px; }
.empty .sub { font-size: 11.5px; }
.empty.err { color: var(--danger); }
.bar { display: flex; align-items: center; justify-content: space-between; padding: 0 2px 2px; }
.meta { font: 11.5px var(--mono); color: var(--muted); }
</style>

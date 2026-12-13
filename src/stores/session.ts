import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import type { Backend, Box, Prediction } from '../ml/types'

export type Status = 'idle' | 'loading' | 'running' | 'error'

/** Runtime state only. Nothing here is persisted; settings reset on reload by design. */
export const useSession = defineStore('session', () => {
  const status = ref<Status>('idle')
  const error = ref('')
  const backend = ref<Backend | null>(null)
  const fps = ref(0)
  const prediction = shallowRef<Prediction | null>(null)
  /** Face box, updated every tracked frame (faster than classification). */
  const box = shallowRef<Box | null>(null)

  // Privacy controls
  const blurPreview = ref(false)
  const feedbackOptIn = ref(false)
  const saveCrops = ref(false)

  return { status, error, backend, fps, prediction, box, blurPreview, feedbackOptIn, saveCrops }
})

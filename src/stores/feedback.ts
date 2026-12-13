import { defineStore } from 'pinia'
import { ref } from 'vue'
import { openDB, type IDBPDatabase } from 'idb'
import type { Emotion } from '../ml/types'
import { CROP_SIZE, MODEL_ID } from '../ml/emotion'

export interface FeedbackRecord {
  id?: number
  ts: number
  model: string
  predicted: Emotion
  corrected: Emotion
  probs: Record<Emotion, number>
  /** Optional 64x64 grayscale crop, base64. Only stored when the user opts in. */
  crop?: string
}

let dbp: Promise<IDBPDatabase> | null = null
const db = () =>
  (dbp ??= openDB('perceptimirror', 1, {
    upgrade(d) {
      d.createObjectStore('feedback', { keyPath: 'id', autoIncrement: true })
    },
  }))

function toBase64(a: Uint8ClampedArray): string {
  let s = ''
  for (const v of a) s += String.fromCharCode(v)
  return btoa(s)
}

export const useFeedback = defineStore('feedback', () => {
  const items = ref<FeedbackRecord[]>([])

  async function load() {
    items.value = (await (await db()).getAll('feedback')).reverse()
  }

  async function add(r: Omit<FeedbackRecord, 'id' | 'ts' | 'model' | 'crop'>, crop?: Uint8ClampedArray) {
    const rec: FeedbackRecord = { ...r, ts: Date.now(), model: MODEL_ID, crop: crop ? toBase64(crop) : undefined }
    await (await db()).add('feedback', rec)
    await load()
  }

  async function remove(id: number) {
    await (await db()).delete('feedback', id)
    await load()
  }

  async function clear() {
    await (await db()).clear('feedback')
    items.value = []
  }

  function exportJson() {
    const blob = new Blob(
      [JSON.stringify({ version: 1, model: MODEL_ID, classes: 8, cropSize: CROP_SIZE, exportedAt: new Date().toISOString(), records: items.value }, null, 2)],
      { type: 'application/json' },
    )
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `perceptimirror-feedback-${Date.now()}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  return { items, load, add, remove, clear, exportJson }
})

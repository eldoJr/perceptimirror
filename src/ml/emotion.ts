import * as ort from 'onnxruntime-web/webgpu'
import * as tf from '@tensorflow/tfjs-core'
import '@tensorflow/tfjs-backend-webgpu'
import '@tensorflow/tfjs-backend-cpu'
import { EMOTIONS, type Backend, type Box, type Emotion } from './types'

const SIZE = 64
let session: ort.InferenceSession | null = null
let inputName = ''
let backend: Backend = 'wasm'
const scratch = document.createElement('canvas')
scratch.width = scratch.height = SIZE
const sctx = scratch.getContext('2d', { willReadFrequently: true })!

export async function loadEmotionModel(): Promise<Backend> {
  if (session) return backend
  ort.env.wasm.wasmPaths = '/ort/'
  ort.env.wasm.numThreads = 1 // avoids SharedArrayBuffer / COOP+COEP requirement

  // TF.js handles pre-processing tensors; prefer WebGPU, fall back to CPU.
  const tfOk = await tf.setBackend('webgpu').catch(() => false)
  if (!tfOk) await tf.setBackend('cpu')
  await tf.ready()

  const url = '/models/emotion-ferplus-8.onnx'
  try {
    session = await ort.InferenceSession.create(url, { executionProviders: ['webgpu'] })
    backend = 'webgpu'
  } catch {
    session = await ort.InferenceSession.create(url, { executionProviders: ['wasm'] })
    backend = 'wasm'
  }
  inputName = session.inputNames[0]
  return backend
}

function softmax(x: Float32Array): number[] {
  const m = Math.max(...x)
  const e = Array.from(x, (v) => Math.exp(v - m))
  const s = e.reduce((a, b) => a + b, 0)
  return e.map((v) => v / s)
}

export interface Classification {
  label: Emotion
  probs: Record<Emotion, number>
  crop: Uint8ClampedArray
}

export async function classify(video: HTMLVideoElement, box: Box): Promise<Classification> {
  if (!session) throw new Error('Emotion model not loaded')
  // Crop the face into a 64x64 canvas, then grayscale it with TF.js.
  sctx.drawImage(video, box.x, box.y, box.w, box.h, 0, 0, SIZE, SIZE)
  const gray = tf.tidy(() => {
    const rgb = tf.cast(tf.browser.fromPixels(scratch), 'float32') // [64,64,3]
    const weights = tf.tensor2d([[0.299], [0.587], [0.114]]) // luma
    return tf.matMul(tf.reshape(rgb, [SIZE * SIZE, 3]), weights) // [4096,1]
  })
  const data = (await gray.data()) as Float32Array
  gray.dispose()

  const input = new ort.Tensor('float32', data, [1, 1, SIZE, SIZE])
  const out = await session.run({ [inputName]: input })
  const logits = out[session.outputNames[0]].data as Float32Array
  const p = softmax(logits)
  const probs = {} as Record<Emotion, number>
  let best = 0
  EMOTIONS.forEach((e, i) => {
    probs[e] = p[i]
    if (p[i] > p[best]) best = i
  })
  const crop = new Uint8ClampedArray(data.length)
  for (let i = 0; i < data.length; i++) crop[i] = data[i]
  return { label: EMOTIONS[best], probs, crop }
}

export function disposeEmotionModel(): void {
  session?.release()
  session = null
}

import * as ort from 'onnxruntime-web/webgpu'
import ortMjs from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.mjs?url'
import ortWasm from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url'
import { EMOTIONS, type Backend, type Box, type Emotion } from './types'

/**
 * HSEmotion EfficientNet-B0 (Savchenko, Apache-2.0), trained on AffectNet-8.
 * Input: [1,3,224,224] RGB, ImageNet mean/std. Output: 8 logits in the order below.
 */
export const MODEL_ID = 'hsemotion-enet_b0_8_best_vgaf'
const MODEL_URL = '/models/enet_b0_8_best_vgaf.onnx'
const MODEL_CLASSES: Emotion[] = ['anger', 'contempt', 'disgust', 'fear', 'happiness', 'neutral', 'sadness', 'surprise']
const SIZE = 224
const MEAN = [0.485, 0.456, 0.406]
const STD = [0.229, 0.224, 0.225]
/** Size of the grayscale crop kept for optional feedback records. */
export const CROP_SIZE = 64

let session: ort.InferenceSession | null = null
let backend: Backend = 'wasm'
const input = new Float32Array(3 * SIZE * SIZE)

const canvas = document.createElement('canvas')
canvas.width = canvas.height = SIZE
const ctx = canvas.getContext('2d', { willReadFrequently: true })!
const small = document.createElement('canvas')
small.width = small.height = CROP_SIZE
const sctx = small.getContext('2d', { willReadFrequently: true })!

export async function loadEmotionModel(prefer: Backend = 'webgpu'): Promise<Backend> {
  if (session) return backend
  // Bundler-resolved URLs (not /public) so Vite dev and build both serve them locally.
  ort.env.wasm.wasmPaths = { mjs: ortMjs, wasm: ortWasm }
  ort.env.wasm.numThreads = 1 // avoids SharedArrayBuffer / COOP+COEP requirement

  const order: Backend[] = prefer === 'webgpu' ? ['webgpu', 'wasm'] : ['wasm']
  for (const ep of order) {
    try {
      session = await ort.InferenceSession.create(MODEL_URL, { executionProviders: [ep], graphOptimizationLevel: 'all' })
      backend = ep
      break
    } catch (e) {
      if (ep === order[order.length - 1]) throw e
    }
  }
  await run(input) // warm-up: compiles shaders before the first real frame
  return backend
}

function softmax(x: Float32Array): number[] {
  const m = Math.max(...x)
  const e = Array.from(x, (v) => Math.exp(v - m))
  const s = e.reduce((a, b) => a + b, 0)
  return e.map((v) => v / s)
}

async function run(x: Float32Array) {
  if (!session) throw new Error('Emotion model not loaded')
  const out = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, SIZE, SIZE]) })
  const p = softmax(out[session.outputNames[0]].data as Float32Array)
  const probs = {} as Record<Emotion, number>
  MODEL_CLASSES.forEach((e, i) => (probs[e] = p[i]))
  let label: Emotion = EMOTIONS[0]
  for (const e of EMOTIONS) if (probs[e] > probs[label]) label = e
  return { label, probs }
}

export interface Classification {
  label: Emotion
  probs: Record<Emotion, number>
  crop: Uint8ClampedArray
}

/** Draws the face upright (roll removed) into the 224x224 canvas. */
function drawAligned(video: HTMLVideoElement, box: Box) {
  const cx = box.x + box.w / 2
  const cy = box.y + box.h / 2
  const k = SIZE / box.w
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, SIZE, SIZE)
  ctx.translate(SIZE / 2, SIZE / 2)
  ctx.rotate(-box.roll)
  ctx.scale(k, k)
  ctx.drawImage(video, -cx, -cy)
}

export async function classify(video: HTMLVideoElement, box: Box): Promise<Classification> {
  drawAligned(video, box)
  const d = ctx.getImageData(0, 0, SIZE, SIZE).data
  const plane = SIZE * SIZE
  for (let i = 0, j = 0; i < plane; i++, j += 4) {
    input[i] = (d[j] / 255 - MEAN[0]) / STD[0]
    input[i + plane] = (d[j + 1] / 255 - MEAN[1]) / STD[1]
    input[i + 2 * plane] = (d[j + 2] / 255 - MEAN[2]) / STD[2]
  }
  const r = await run(input)

  sctx.drawImage(canvas, 0, 0, CROP_SIZE, CROP_SIZE)
  const sd = sctx.getImageData(0, 0, CROP_SIZE, CROP_SIZE).data
  const crop = new Uint8ClampedArray(CROP_SIZE * CROP_SIZE)
  for (let i = 0, j = 0; i < crop.length; i++, j += 4) crop[i] = sd[j] * 0.299 + sd[j + 1] * 0.587 + sd[j + 2] * 0.114
  return { ...r, crop }
}

export function disposeEmotionModel(): void {
  session?.release()
  session = null
}

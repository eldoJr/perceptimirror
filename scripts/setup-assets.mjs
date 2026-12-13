// Copies WASM runtimes into public/ and downloads model files if missing,
// so the app never needs a CDN at runtime (privacy: nothing leaves the device).
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const pub = join(root, 'public')

function copyDir(from, to, filter = () => true) {
  if (!existsSync(from)) return
  mkdirSync(to, { recursive: true })
  for (const f of readdirSync(from)) if (filter(f)) cpSync(join(from, f), join(to, f))
}

copyDir(join(root, 'node_modules/onnxruntime-web/dist'), join(pub, 'ort'), (f) =>
  /^ort-wasm-simd-threaded.*\.(wasm|mjs)$/.test(f),
)
copyDir(join(root, 'node_modules/@mediapipe/tasks-vision/wasm'), join(pub, 'mediapipe'))

const models = [
  [
    'face_landmarker.task',
    'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
  ],
  [
    'emotion-ferplus-8.onnx',
    'https://github.com/onnx/models/raw/refs/heads/main/validated/vision/body_analysis/emotion_ferplus/model/emotion-ferplus-8.onnx',
  ],
]
mkdirSync(join(pub, 'models'), { recursive: true })
for (const [name, url] of models) {
  const dest = join(pub, 'models', name)
  if (existsSync(dest)) continue
  try {
    console.log(`[setup] downloading ${name}`)
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    writeFileSync(dest, Buffer.from(await res.arrayBuffer()))
  } catch (e) {
    console.warn(`[setup] could not download ${name}: ${e.message}`)
  }
}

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

copyDir(join(root, 'node_modules/@mediapipe/tasks-vision/wasm'), join(pub, 'mediapipe'))

const models = [
  [
    'face_landmarker.task',
    'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
  ],
  [
    'enet_b0_8_best_vgaf.onnx',
    'https://raw.githubusercontent.com/HSE-asavchenko/face-emotion-recognition/main/models/affectnet_emotions/onnx/enet_b0_8_best_vgaf.onnx',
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

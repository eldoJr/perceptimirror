import { useSession } from '../stores/session'
import { detectFace, loadFaceDetector } from './face'
import { classify, loadEmotionModel } from './emotion'
import { EMOTIONS, type Emotion } from './types'

let stream: MediaStream | null = null
let raf = 0
let running = false
let smooth: Record<Emotion, number> | null = null

const ALPHA = 0.35 // EMA smoothing of probabilities
const CLASSIFY_INTERVAL = 120 // ms between emotion inferences

export async function startPipeline(video: HTMLVideoElement) {
  const s = useSession()
  s.error = ''
  s.status = 'loading'
  try {
    const [backend] = await Promise.all([loadEmotionModel(), loadFaceDetector()])
    s.backend = backend
    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 960 }, height: { ideal: 720 }, facingMode: 'user' },
      audio: false,
    })
    video.srcObject = stream
    await video.play()
  } catch (e) {
    stopPipeline(video)
    s.status = 'error'
    s.error = e instanceof Error ? e.message : String(e)
    return
  }
  s.status = 'running'
  running = true
  let lastClassify = 0
  let frames = 0
  let fpsT = performance.now()
  let busy = false
  let lastVideoTime = -1

  // Face tracking runs on every new video frame; the (slower, steadier) classifier runs at ~8 Hz.
  const tick = async (now: number) => {
    if (!running) return
    raf = requestAnimationFrame(tick)
    if (video.readyState < 2 || video.currentTime === lastVideoTime) return
    lastVideoTime = video.currentTime
    const box = detectFace(video, now)
    s.box = box
    frames++
    if (now - fpsT >= 1000) {
      s.fps = Math.round((frames * 1000) / (now - fpsT))
      frames = 0
      fpsT = now
    }
    if (!box) {
      s.prediction = null
      smooth = null
      return
    }
    if (busy || now - lastClassify < CLASSIFY_INTERVAL) return
    busy = true
    lastClassify = now
    try {
      const t0 = performance.now()
      const c = await classify(video, box)
      if (!running) return
      smooth = smooth ?? c.probs
      const probs = {} as Record<Emotion, number>
      let best: Emotion = 'neutral'
      for (const e of EMOTIONS) {
        probs[e] = smooth[e] * (1 - ALPHA) + c.probs[e] * ALPHA
        if (probs[e] > probs[best]) best = e
      }
      smooth = probs
      s.prediction = { label: best, probs, crop: c.crop, box, latencyMs: performance.now() - t0 }
    } catch (e) {
      console.error(e)
    } finally {
      busy = false
    }
  }
  raf = requestAnimationFrame(tick)
}

/** Stops inference and releases the camera. */
export function stopPipeline(video?: HTMLVideoElement | null) {
  const s = useSession()
  running = false
  cancelAnimationFrame(raf)
  stream?.getTracks().forEach((t) => t.stop())
  stream = null
  if (video) video.srcObject = null
  smooth = null
  s.prediction = null
  s.box = null
  s.fps = 0
  if (s.status !== 'error') s.status = 'idle'
}

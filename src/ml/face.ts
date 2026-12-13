import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import type { Box } from './types'

let landmarker: FaceLandmarker | null = null

export async function loadFaceDetector(): Promise<void> {
  if (landmarker) return
  const fileset = await FilesetResolver.forVisionTasks('/mediapipe')
  const make = (delegate: 'GPU' | 'CPU') =>
    FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: '/models/face_landmarker.task', delegate },
      runningMode: 'VIDEO',
      numFaces: 1,
    })
  try {
    landmarker = await make('GPU')
  } catch {
    landmarker = await make('CPU')
  }
}

/** Returns a square-ish pixel box around the largest face, or null. */
export function detectFace(video: HTMLVideoElement, ts: number): Box | null {
  if (!landmarker || video.videoWidth === 0) return null
  const res = landmarker.detectForVideo(video, ts)
  const lm = res.faceLandmarks[0]
  if (!lm) return null
  let minX = 1, minY = 1, maxX = 0, maxY = 0
  for (const p of lm) {
    if (p.x < minX) minX = p.x
    if (p.y < minY) minY = p.y
    if (p.x > maxX) maxX = p.x
    if (p.y > maxY) maxY = p.y
  }
  const W = video.videoWidth
  const H = video.videoHeight
  const cx = ((minX + maxX) / 2) * W
  const cy = ((minY + maxY) / 2) * H
  const side = Math.max((maxX - minX) * W, (maxY - minY) * H) * 1.05
  // Outer eye corners (MediaPipe mesh indices 33 and 263) give the head roll.
  const l = lm[33], r = lm[263]
  const roll = Math.atan2((r.y - l.y) * H, (r.x - l.x) * W)
  return { x: cx - side / 2, y: cy - side / 2, w: side, h: side, roll }
}

export function disposeFaceDetector(): void {
  landmarker?.close()
  landmarker = null
}

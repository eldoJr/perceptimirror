export const EMOTIONS = [
  'neutral',
  'happiness',
  'surprise',
  'sadness',
  'anger',
  'disgust',
  'fear',
  'contempt',
] as const
export type Emotion = (typeof EMOTIONS)[number]

export interface Box {
  x: number
  y: number
  w: number
  h: number
  /** Head roll in radians (eye line angle), used to align the crop. */
  roll: number
}

export interface Prediction {
  label: Emotion
  probs: Record<Emotion, number>
  /** 64x64 grayscale face crop used for inference (row-major, 0-255). */
  crop: Uint8ClampedArray
  box: Box
  latencyMs: number
}

export type Backend = 'webgpu' | 'wasm'

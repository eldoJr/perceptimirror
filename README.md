<p align="center">
  <img src=".github/wordmark.svg" alt="PerceptiMirror" width="320" />
</p>

<p align="center">
  Real-time facial expression analysis that runs entirely in your browser.<br />
  Video never leaves your device.
</p>

<p align="center">
  <img alt="Vue 3" src="https://img.shields.io/badge/Vue-3-0b0c0e?style=flat-square&logo=vuedotjs&logoColor=5eead4" />
  <img alt="WebGPU" src="https://img.shields.io/badge/WebGPU-accelerated-0b0c0e?style=flat-square" />
  <img alt="ONNX Runtime Web" src="https://img.shields.io/badge/ONNX_Runtime-Web-0b0c0e?style=flat-square&logo=onnx&logoColor=5eead4" />
  <img alt="MediaPipe" src="https://img.shields.io/badge/MediaPipe-Face_Landmarker-0b0c0e?style=flat-square" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-0b0c0e?style=flat-square&logo=typescript&logoColor=5eead4" />
</p>

---

## Overview

PerceptiMirror detects a face in the webcam feed and estimates its facial expression in real time. All inference runs on the user's machine through WebGPU, with a WebAssembly fallback. No frames, images or results are sent to a server.

The app is built around three ideas:

- **Privacy by default.** The camera starts only on request and is released on stop. Models and runtimes are served from the app itself, so no third-party requests are made at runtime.
- **Honest output.** The interface states that it reads facial expressions, not internal emotional states.
- **User correction.** With opt-in consent, users can relabel predictions. Corrections are stored locally and can be exported as a structured dataset for fine-tuning.

## Features

| Area | Details |
| --- | --- |
| Face tracking | MediaPipe Face Landmarker on every video frame (GPU delegate, CPU fallback) |
| Expression model | HSEmotion EfficientNet-B0, trained on AffectNet, 8 classes |
| Inference | ONNX Runtime Web on WebGPU, WASM fallback, shader warm-up on load |
| Preprocessing | Face crop aligned by eye-line roll, 224×224 RGB, ImageNet normalization |
| Stability | Expression inference at ~8 Hz with exponential smoothing |
| Privacy controls | Blur preview, opt-in feedback, separate opt-in for storing face crops |
| Feedback data | IndexedDB storage, per-entry delete, delete all, JSON export |
| Interface | Compact dark UI, Motion and GSAP animation, respects reduced motion |

Classes: neutral, happiness, surprise, sadness, anger, disgust, fear, contempt.

## Getting started

**Requirements:** Node.js 20.19+ or 22.12+, and a browser with WebGPU (Chrome or Edge 113+). Other browsers fall back to WebAssembly.

```bash
git clone https://github.com/eldoJr/perceptimirror.git
cd perceptimirror
npm install      # also fetches the models (~20 MB) and copies MediaPipe WASM into public/
npm run dev      # http://localhost:5173
```

| Script | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run `vue-tsc` without emitting |

Camera access requires a secure context: `localhost` during development, HTTPS in production.

## Architecture

```mermaid
flowchart LR
  A[Webcam] --> B[MediaPipe<br/>Face Landmarker]
  B -->|box + roll, every frame| C[Overlay]
  B -->|~8 Hz| D[Align and crop<br/>224×224 RGB]
  D --> E[HSEmotion ONNX<br/>WebGPU / WASM]
  E --> F[Softmax + smoothing]
  F --> G[Scores UI]
  G -->|opt-in correction| H[(IndexedDB)]
  H --> I[JSON export]
```

```
src/
├── ml/
│   ├── face.ts         Face detection, bounding box and head roll
│   ├── emotion.ts      Model loading, preprocessing, inference
│   ├── pipeline.ts     Camera loop, scheduling, smoothing
│   └── types.ts        Shared types and class labels
├── stores/
│   ├── session.ts      Runtime state (not persisted)
│   └── feedback.ts     Corrections in IndexedDB, export
├── components/         Video stage, score bars, privacy and feedback panels
└── App.vue
scripts/setup-assets.mjs  Copies MediaPipe WASM and downloads models on install
```

## Privacy

- Frames are processed in memory and discarded.
- Settings are held in memory only and reset on reload.
- Feedback is off by default. When enabled, each record contains the predicted label, the corrected label and the scores.
- Face crops (64×64 grayscale) are stored only if the user turns on **Include face crop**.
- All stored data stays in the browser's IndexedDB and can be deleted from the interface at any time.

### Export format

```json
{
  "version": 1,
  "model": "hsemotion-enet_b0_8_best_vgaf",
  "classes": 8,
  "cropSize": 64,
  "exportedAt": "2026-12-13T12:00:00.000Z",
  "records": [
    {
      "ts": 1765627200000,
      "model": "hsemotion-enet_b0_8_best_vgaf",
      "predicted": "neutral",
      "corrected": "sadness",
      "probs": { "neutral": 0.61, "sadness": 0.22, "...": 0.17 },
      "crop": "<base64, optional>"
    }
  ]
}
```

## Limitations

Facial expressions are not emotions. A person can smile while sad or look neutral while happy, and expression varies across cultures and individuals. Results are a statistical estimate of how a face appears and should not be used to make decisions about people.

The model performs best on frontal, well-lit faces. Subtle expressions often read as neutral, and contempt, disgust and fear are commonly confused.

## Roadmap

- [ ] Local fine-tuning of the classifier head on exported corrections
- [ ] Store aligned RGB crops for training-quality feedback
- [ ] Per-session confusion summary built from corrections
- [ ] Offline support with a service worker

## Acknowledgements

- [HSEmotion](https://github.com/HSE-asavchenko/face-emotion-recognition) by Andrey Savchenko, expression model (Apache-2.0)
- [MediaPipe Face Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker) by Google (Apache-2.0)
- [ONNX Runtime Web](https://onnxruntime.ai/) by Microsoft (MIT)

---

<p align="center">
  Designed and built by <a href="https://github.com/eldoJr"><b>Eldo Macuacua</b></a>
</p>

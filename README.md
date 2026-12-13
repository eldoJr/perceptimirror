# PerceptiMirror

> Real-time on-device face emotion analysis with privacy-first design and corrective feedback.

PerceptiMirror is a browser-based application that performs real-time face detection and emotion classification entirely on the user's device. Leveraging WebGPU for accelerated inference and TensorFlow.js, it ensures video frames never leave the client, addressing privacy concerns. The project introduces a privacy toggle, a clear disclaimer about the distinction between facial expressions and internal emotional states, and an opt-in feedback loop. Users can correct misclassifications, generating a structured dataset that can be exported or used to fine-tune a local model, turning the user into an active participant in model improvement.

## Stack
`Vue.js`, `TensorFlow.js`, `WebGPU`, `MediaPipe`, `ONNX` etc(need professional animations ui so use motion, GSP and others)

## What you will learn
- Implementing on-device ML inference using WebGPU and TensorFlow.js to handle compute-intensive tasks in the browser.
- Integrating MediaPipe for robust real-time face landmark detection and preprocessing.
- Designing a privacy-conscious architecture that uses local-only state management and opt-in data flows.
- Building a data pipeline for collecting user feedback and correcting model predictions to improve accuracy.

**Area:** Machine Learning | **Difficulty:** advanced 

## Run it
```bash
npm install     # also copies WASM runtimes to public/ and downloads the two models (~39 MB)
npm run dev     # http://localhost:5173, use Chrome/Edge for WebGPU
npm run build
```

## How it works
- `src/ml/face.ts`: MediaPipe Face Landmarker finds the face box.
- `src/ml/emotion.ts`: the face is cropped to 64×64, converted to grayscale with TF.js (WebGPU backend), then classified by the FER+ ONNX model on onnxruntime-web (WebGPU, WASM fallback).
- `src/ml/pipeline.ts`: camera loop at up to 15 Hz with probability smoothing.
- `src/stores/feedback.ts`: opt-in corrections saved in IndexedDB, exportable as JSON. Face crops are stored only if the user enables them.
- All models and runtimes are served locally. No network calls are made at runtime.

## Next steps
- Fine-tune the classifier head on exported feedback, locally.
- Add a per-session confusion summary from the corrections.

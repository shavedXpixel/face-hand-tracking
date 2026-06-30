# Face and Hand Tracking (VisionAI)

Real-time face detection and hand landmark tracking in the browser using React, TypeScript, Vite, and MediaPipe Tasks Vision.

## Features

- Real-time webcam stream processing
- Face detection with bounding boxes and confidence scores
- Hand tracking with landmarks and connector lines
- Lightweight React + Vite setup for fast local development

## Tech Stack

- React 19
- TypeScript
- Vite
- MediaPipe Tasks Vision (`@mediapipe/tasks-vision`)
- Oxlint

## Getting Started

### Prerequisites

- Node.js 18+ (recommended)
- npm

### Installation

```bash
npm install
```

### Run in Development

```bash
npm run dev
```

Open the local URL shown in your terminal (usually `http://localhost:5173`).

When prompted by the browser, allow camera access.

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

### Lint

```bash
npm run lint
```

## Project Structure

```text
face-hand-tracking/
|- public/
|- src/
|  |- App.tsx
|  |- App.css
|  |- index.css
|  |- main.tsx
|- index.html
|- package.json
|- tsconfig.json
|- vite.config.ts
```

## Notes

- This app uses MediaPipe models loaded from CDN/hosted URLs at runtime.
- Webcam access is required for tracking features.

## License

This project is for learning and experimentation. Add a license file if you plan to distribute it.

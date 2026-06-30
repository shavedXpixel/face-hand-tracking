import React, { useEffect, useRef, useState } from 'react';
import {
  FaceDetector,
  HandLandmarker,
  FilesetResolver,
  DrawingUtils,
} from '@mediapipe/tasks-vision';
import './App.css';

function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [isCameraActive, setIsCameraActive] = useState(false);

  // References to our models and animation loop
  const faceDetectorRef = useRef<FaceDetector | null>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const animationFrameId = useRef<number>();
  const lastVideoTime = useRef(-1);

  useEffect(() => {
    // Initialize MediaPipe Models
    const initModels = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
        );

        const faceDetector = await FaceDetector.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite`
          },
          runningMode: 'VIDEO',
        });

        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`
          },
          runningMode: 'VIDEO',
          numHands: 2,
        });

        faceDetectorRef.current = faceDetector;
        handLandmarkerRef.current = handLandmarker;
        setIsModelLoading(false);
      } catch (error) {
        console.error('Failed to load MediaPipe models:', error);
      }
    };

    initModels();

    return () => {
      // Cleanup
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, []);

  const enableCamera = async () => {
    if (!faceDetectorRef.current || !handLandmarkerRef.current) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.addEventListener('loadeddata', () => {
          videoRef.current?.play();
          setIsCameraActive(true);
          predictWebcam();
        });
      }
    } catch (err) {
      console.error('Error accessing webcam:', err);
    }
  };

  const predictWebcam = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !faceDetectorRef.current || !handLandmarkerRef.current) return;

    // Set canvas dimension exactly to the video dimensions
    if (canvas.width !== video.videoWidth) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    const canvasCtx = canvas.getContext('2d');
    if (!canvasCtx) return;

    const startTimeMs = performance.now();

    // Only process if we have a new frame
    if (lastVideoTime.current !== video.currentTime) {
      lastVideoTime.current = video.currentTime;

      // 1. Detect Faces
      const faceResults = faceDetectorRef.current.detectForVideo(video, startTimeMs);
      
      // 2. Detect Hands
      const handResults = handLandmarkerRef.current.detectForVideo(video, startTimeMs);

      // Clear the canvas
      canvasCtx.save();
      canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Face Bounding Boxes
      if (faceResults.detections.length > 0) {
        for (const detection of faceResults.detections) {
          const boundingBox = detection.boundingBox;
          if (boundingBox) {
            canvasCtx.beginPath();
            canvasCtx.lineWidth = 4;
            canvasCtx.strokeStyle = '#06b6d4'; // secondary accent
            canvasCtx.rect(
              boundingBox.originX,
              boundingBox.originY,
              boundingBox.width,
              boundingBox.height
            );
            canvasCtx.stroke();
            
            // Add label background
            canvasCtx.fillStyle = 'rgba(6, 182, 212, 0.2)';
            canvasCtx.fill();
            
            // Draw Confidence Score
            canvasCtx.fillStyle = '#f8fafc';
            canvasCtx.font = '16px Outfit, sans-serif';
            canvasCtx.fillText(
              `Face: ${Math.round((detection.categories[0]?.score || 0) * 100)}%`,
              boundingBox.originX,
              boundingBox.originY - 10
            );
          }
        }
      }

      // Draw Hand Landmarks
      if (handResults.landmarks) {
        const drawingUtils = new DrawingUtils(canvasCtx);
        for (const landmarks of handResults.landmarks) {
          drawingUtils.drawConnectors(landmarks, HandLandmarker.HAND_CONNECTIONS, {
            color: '#8b5cf6', // primary accent
            lineWidth: 5,
          });
          drawingUtils.drawLandmarks(landmarks, {
            color: '#ffffff',
            lineWidth: 2,
            radius: (data) => (data.from ? Math.max(2, 6 * (1 - (data.from?.z || 0))) : 4),
          });
        }
      }
      
      canvasCtx.restore();
    }

    // Loop
    animationFrameId.current = requestAnimationFrame(predictWebcam);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1 className="title">VisionAI</h1>
        <p className="subtitle">Real-time Face & Hand Tracking</p>
      </header>

      <main className="vision-container">
        {isModelLoading && (
          <div className="loading-overlay">
            <div className="spinner"></div>
            <p className="loading-text">Loading AI Models...</p>
          </div>
        )}

        <video
          ref={videoRef}
          className="webcam-video"
          autoPlay
          playsInline
          muted
        ></video>

        <canvas
          ref={canvasRef}
          className="overlay-canvas"
        ></canvas>

        {!isCameraActive && !isModelLoading && (
          <div className="loading-overlay" style={{ background: 'rgba(15,23,42,0.9)' }}>
            <p className="loading-text" style={{ marginBottom: '20px', animation: 'none' }}>
              Camera is ready
            </p>
            <button className="btn active" onClick={enableCamera}>
              Enable Webcam
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

// src/LiveWebcam.jsx
import { useState, useEffect, useRef } from 'react';

import {
  Video,
  Square,
  ShieldCheck,
  Camera,
  Activity,
  ScanFace,
  Info,
  Target,
  Gauge
} from 'lucide-react';

import { runInference } from './utils/modelHelper';

export default function LiveWebcam({ session }) {
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [detectionCount, setDetectionCount] = useState(0);
  const [currentConfidence, setCurrentConfidence] = useState(0);
  const [showToast, setShowToast] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const requestRef = useRef(null);
  const lastDetectionTime = useRef(0);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraOn(true);
        setDetectionCount(0);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();

      tracks.forEach(track => track.stop());

      videoRef.current.srcObject = null;
      setIsCameraOn(false);

      clearTimeout(requestRef.current);

      const ctx = canvasRef.current.getContext('2d');

      ctx.clearRect(
        0,
        0,
        canvasRef.current.width,
        canvasRef.current.height
      );
    }
  };

  const detectFrame = async () => {
    if (
      !videoRef.current ||
      !canvasRef.current ||
      !session ||
      videoRef.current.readyState !== 4
    ) {
      requestRef.current = setTimeout(detectFrame, 50);
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (canvas.width !== video.videoWidth) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const detection = await runInference(
      session,
      video,
      video.videoWidth,
      video.videoHeight
    );

    if (detection) {
      const scaleX = video.videoWidth / 640;
      const scaleY = video.videoHeight / 640;

      const realX = (detection.x - detection.w / 2) * scaleX;
      const realY = (detection.y - detection.h / 2) * scaleY;
      const realW = detection.w * scaleX;
      const realH = detection.h * scaleY;

      ctx.strokeStyle = '#8AD64F';
      ctx.lineWidth = 4;
      ctx.strokeRect(realX, realY, realW, realH);

      setCurrentConfidence(
        (detection.confidence * 100).toFixed(1)
      );

      // Counter Logic with 1.5 second cooldown
      const now = Date.now();

      if (now - lastDetectionTime.current > 1500) {
        setDetectionCount(prev => prev + 1);
        setShowToast(true);

        lastDetectionTime.current = now;

        // Hide toast after 2 seconds
        setTimeout(() => setShowToast(false), 2000);
      }

    } else {
      setCurrentConfidence(0);
    }

    requestRef.current = setTimeout(detectFrame, 50);
  };

  useEffect(() => {
    if (isCameraOn) {
      requestRef.current = setTimeout(detectFrame, 50);
    }

    return () => clearTimeout(requestRef.current);
  }, [isCameraOn]);

  return (
    <div className="tab-content">

      {/* Heading */}
      <div className="section-heading">
        <div>
          <h3>Live Face Detection</h3>
          <p>
            Start your camera to detect and monitor your face in real time.
          </p>
        </div>

        <div className="section-icon blue">
          <ScanFace size={21} />
        </div>
      </div>

      {/* Main Layout */}
      <div className="webcam-layout">

        {/* Camera Preview */}
        <div className="video-wrapper">

          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{ display: 'none' }}
          />

          <canvas
            ref={canvasRef}
            className={`display-canvas ${isCameraOn ? 'active' : ''}`}
          />

          {!isCameraOn && (
            <div className="placeholder">

              <div className="placeholder-icon">
                <Camera size={35} />
              </div>

              <h4>Your Camera Preview</h4>

              <p>
                Your webcam will appear here.
                Start the camera to begin AI-powered face detection.
              </p>

            </div>
          )}

          {isCameraOn && (
            <div className="preview-label recording">
              <span className="status-dot"></span>
              LIVE DETECTION
            </div>
          )}

          {/* Detection Notification */}
          {isCameraOn && showToast && (
            <div className="live-toast">
              <ShieldCheck size={19} />
              <span>Paul Boison Detected</span>
            </div>
          )}

        </div>

        {/* Detection Insights */}
        <aside className="telemetry-panel">

          <div className="telemetry-header">
            <h3>Detection Insights</h3>
            <Activity size={19} />
          </div>

          {/* Camera Status */}
          <div className="telemetry-stat status-card">
            <div className="stat-card-top">
              <span className="stat-label">Camera Status</span>
              <Camera size={17} />
            </div>

            <span className="stat-value stat-status">
              <span className={`status-dot ${isCameraOn ? 'online' : 'offline'}`} />

              <span className={isCameraOn ? 'text-lime' : 'text-pink'}>
                {isCameraOn ? 'Active' : 'Inactive'}
              </span>
            </span>
          </div>

          {/* Confidence */}
          <div className="telemetry-stat confidence-card">
            <div className="stat-card-top">
              <span className="stat-label">Confidence Score</span>
              <Gauge size={17} />
            </div>

            <span className="stat-value text-blue">
              {isCameraOn ? `${currentConfidence}%` : '--'}
            </span>
          </div>

          {/* Detection Count */}
          <div className="telemetry-stat detection-card">
            <div className="stat-card-top">
              <span className="stat-label">Detection Events</span>
              <Target size={17} />
            </div>

            <span className="stat-value text-orange">
              {detectionCount}
            </span>
          </div>

          <div className="telemetry-note">
            <Info size={15} />
            <span>
              Detection events are counted using a 1.5-second cooldown.
            </span>
          </div>

        </aside>

      </div>

      {/* Camera Control */}
      <div className="controls">

        {!isCameraOn ? (
          <button
            onClick={startCamera}
            className="btn-primary"
          >
            <Video size={18} />
            Start Live Camera
          </button>
        ) : (
          <button
            onClick={stopCamera}
            className="btn-danger"
          >
            <Square size={17} />
            Stop Camera
          </button>
        )}

      </div>

    </div>
  );
}
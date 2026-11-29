
import { useState, useEffect, useRef } from 'react';

import {
  Camera,
  ScanFace,
  CheckCircle,
  XCircle,
  ShieldCheck,
  RotateCcw,
  Video
} from 'lucide-react';

import { runInference } from './utils/modelHelper';

export default function CaptureImage({ session }) {
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [result, setResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [restartCamera, setRestartCamera] = useState(false);

  const videoRef = useRef(null);
  const snapshotCanvasRef = useRef(null);
  const resultCanvasRef = useRef(null);
  const imageRef = useRef(null);
  const streamRef = useRef(null);

  // Start camera
  const startCamera = async () => {
    try {
      setCameraError('');

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          'Camera access is not supported by this browser.'
        );
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        setIsCameraOn(true);
      } else {
        stream.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }

    } catch (error) {
      console.error('Camera error:', error);

      setCameraError(
        'Unable to access your camera. Please check your camera permissions.'
      );

      setIsCameraOn(false);
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setIsCameraOn(false);
  };

  // Release camera when leaving this component
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  // Restart camera after the video element is rendered again
  useEffect(() => {
    if (restartCamera && !capturedImage) {
      setRestartCamera(false);
      startCamera();
    }
  }, [restartCamera, capturedImage]);

  // Capture photo
  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = snapshotCanvasRef.current;

    if (!video || !canvas || video.readyState < 2) {
      setCameraError(
        'The camera is not ready. Please try again.'
      );
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');

    ctx.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    const imageData = canvas.toDataURL('image/jpeg', 0.95);

    setCapturedImage(imageData);
    setResult(null);

    stopCamera();
  };

  // Detect captured image
  const detectFace = async () => {
    if (
      !session ||
      !imageRef.current ||
      !resultCanvasRef.current
    ) {
      return;
    }

    setIsProcessing(true);
    setResult(null);

    try {
      const img = imageRef.current;
      const canvas = resultCanvasRef.current;
      const ctx = canvas.getContext('2d');

      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      ctx.drawImage(
        img,
        0,
        0,
        img.naturalWidth,
        img.naturalHeight
      );

      const detection = await runInference(
        session,
        img,
        img.naturalWidth,
        img.naturalHeight
      );

      if (detection) {
        const scaleX = img.naturalWidth / 640;
        const scaleY = img.naturalHeight / 640;

        const realX = (detection.x - detection.w / 2) * scaleX;
        const realY = (detection.y - detection.h / 2) * scaleY;
        const realW = detection.w * scaleX;
        const realH = detection.h * scaleY;

        // Draw Detection Bounding Box
        ctx.strokeStyle = '#8AD64F';
        ctx.lineWidth = 5;
        ctx.strokeRect(realX, realY, realW, realH);

        setResult({
          found: true,
          confidence: (detection.confidence * 100).toFixed(1)
        });

      } else {
        setResult({ found: false });
      }

    } catch (error) {
      console.error('Image detection failed:', error);

      setResult({ found: false });

    } finally {
      setIsProcessing(false);
    }
  };

  // Retake photo
  const retakePhoto = () => {
    setCapturedImage(null);
    setResult(null);
    setCameraError('');
    setRestartCamera(true);
  };

  // Capture another photo
  const captureAnother = () => {
    setCapturedImage(null);
    setResult(null);
    setCameraError('');
    setRestartCamera(true);
  };

  return (
    <div className="tab-content">

      {/* Heading */}
      <div className="section-heading">
        <div>
          <h3>Capture Image</h3>
          <p>
            Take a picture using your webcam and analyze it with AI.
          </p>
        </div>

        <div className="section-icon orange">
          <Camera size={21} />
        </div>
      </div>

      {/* Hidden Snapshot Canvas */}
      <canvas
        ref={snapshotCanvasRef}
        style={{ display: 'none' }}
      />

      {/* Camera Preview */}
      {!capturedImage && (
        <div className="capture-stage">

          <div
            className="video-wrapper"
            style={{ position: 'relative' }}
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{
                display: isCameraOn ? 'block' : 'none',
                width: '100%',
                height: 'auto',
                borderRadius: '14px'
              }}
            />

            {!isCameraOn && (
              <div className="placeholder">

                <div className="placeholder-icon">
                  <Camera size={35} />
                </div>

                <h4>Ready to Capture</h4>

                <p>
                  Start your camera to take a picture for AI face detection.
                </p>

              </div>
            )}

            {isCameraOn && (
              <div className="preview-label recording">
                <span className="status-dot" />
                CAMERA ACTIVE
              </div>
            )}

          </div>

          {/* Camera Error */}
          {cameraError && (
            <p
              style={{
                color: '#D94B65',
                textAlign: 'center',
                marginTop: '14px'
              }}
            >
              {cameraError}
            </p>
          )}

          {/* Camera Controls */}
          <div className="controls">

            {!isCameraOn ? (
              <button
                onClick={startCamera}
                className="btn-primary"
              >
                <Video size={18} />
                Start Camera
              </button>
            ) : (
              <button
                onClick={capturePhoto}
                className="btn-primary"
              >
                <Camera size={18} />
                Capture Photo
              </button>
            )}

          </div>

        </div>
      )}

      {/* Captured Image Preview */}
      {capturedImage && (
        <div className="image-preview-container">

          <div className="image-result-header">
            <h3>Captured Photo</h3>
            <span>Ready for AI analysis</span>
          </div>

          <div
            className="image-preview-wrapper"
            style={{ position: 'relative' }}
          >

            <img
              ref={imageRef}
              src={capturedImage}
              alt="Captured for face detection"
              style={{
                display: result ? 'none' : 'block',
                width: '100%',
                height: 'auto',
                borderRadius: '12px'
              }}
            />

            <canvas
              ref={resultCanvasRef}
              className="display-canvas active"
              style={{
                display: result ? 'block' : 'none',
                width: '100%',
                height: 'auto'
              }}
            />

          </div>

          {/* Processing */}
          {isProcessing && (
            <p className="processing-text">
              <ScanFace size={17} />
              Analyzing your captured image...
            </p>
          )}

          {/* Detection Success */}
          {result && result.found && (
            <div className="success-card">

              <div className="result-icon-wrapper">
                <CheckCircle size={29} />
              </div>

              <div className="result-content">
                <h4>Identity Confirmed</h4>

                <p>
                  Paul Boison is present in this image.
                  The AI model successfully identified the face.
                </p>
              </div>

              <div className="confidence-badge">
                <ShieldCheck size={16} />
                {result.confidence}% Confidence
              </div>

            </div>
          )}

          {/* Detection Failed */}
          {result && !result.found && (
            <div className="error-card">

              <div className="result-icon-wrapper">
                <XCircle size={29} />
              </div>

              <div className="result-content">
                <h4>Face Not Detected</h4>

                <p>
                  Paul Boison could not be identified in this image.
                  Try another photo with better lighting or a clearer face.
                </p>
              </div>

            </div>
          )}

          {/* Action Buttons */}
          <div
            className="controls"
            style={{ flexWrap: 'wrap' }}
          >

            {!result && (
              <button
                onClick={detectFace}
                className="btn-primary"
                disabled={!session || isProcessing}
              >
                <ScanFace size={18} />
                {isProcessing ? 'Detecting...' : 'Detect Face'}
              </button>
            )}

            <button
              onClick={retakePhoto}
              className="btn-secondary"
              disabled={isProcessing}
            >
              <RotateCcw size={17} />
              Retake Photo
            </button>

            {result && (
              <button
                onClick={captureAnother}
                className="btn-primary"
                disabled={isProcessing}
              >
                <Camera size={17} />
                Capture Another Image
              </button>
            )}

          </div>

          {/* Model Status */}
          {!session && (
            <p
              style={{
                textAlign: 'center',
                color: '#D94B65',
                marginTop: '12px'
              }}
            >
              AI model is not ready yet. Please wait for the system to come online.
            </p>
          )}

        </div>
      )}

    </div>
  );
}

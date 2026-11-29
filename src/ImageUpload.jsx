
import { useState, useRef } from 'react';

import {
  UploadCloud,
  CheckCircle,
  XCircle,
  Image as ImageIcon,
  ScanFace,
  RotateCcw,
  ShieldCheck
} from 'lucide-react';

import { runInference } from './utils/modelHelper';

export default function ImageUpload({ session }) {
  const [imageSrc, setImageSrc] = useState(null);
  const [result, setResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const canvasRef = useRef(null);
  const imageRef = useRef(null);

  // Handle selected or dropped image
  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) {
      return;
    }

    const url = URL.createObjectURL(file);

    setImageSrc(url);
    setResult(null);
  };

  // Normal file picker
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    handleFile(file);
    e.target.value = '';
  };

  // Allow files to be dragged over the upload area
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  // Handle entering the upload area
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  // Handle leaving the upload area
  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (
      !e.currentTarget.contains(e.relatedTarget)
    ) {
      setIsDragging(false);
    }
  };

  // Handle dropped image
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(false);

    const file = e.dataTransfer.files[0];

    if (file) {
      handleFile(file);
    }
  };

  const processImage = async () => {
    if (!session || !imageRef.current) return;

    setIsProcessing(true);
    setResult(null);

    try {
      const img = imageRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      canvas.width = img.width;
      canvas.height = img.height;

      ctx.drawImage(img, 0, 0, img.width, img.height);

      const detection = await runInference(
        session,
        img,
        img.width,
        img.height
      );

      if (detection) {
        const scaleX = img.width / 640;
        const scaleY = img.height / 640;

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
      console.error('Image analysis failed:', error);
      setResult({ found: false });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="tab-content">

      {/* Heading */}
      <div className="section-heading">
        <div>
          <h3>Image Analysis</h3>
          <p>
            Upload a photo to analyze and detect Paul Boison.
          </p>
        </div>

        <div className="section-icon orange">
          <ImageIcon size={21} />
        </div>
      </div>

      {/* Upload */}
      {!imageSrc ? (
        <label
          className={`upload-dropzone ${isDragging ? 'dragging' : ''}`}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >

          <div className="upload-icon-wrapper">
            <UploadCloud size={35} />
          </div>

          <h3>Upload an Image for Detection</h3>

          <p>
            Drag an image here or browse your device to select a photo.
          </p>

          <span className="upload-hint">
            Browse Files
          </span>

          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            hidden
          />

        </label>
      ) : (

        /* Preview */
        <div className="image-preview-container">

          <div className="image-result-header">
            <h3>Analysis Preview</h3>
            <span>AI-powered detection</span>
          </div>

          <img
            ref={imageRef}
            src={imageSrc}
            alt="Uploaded image"
            style={{ display: 'none' }}
            onLoad={processImage}
          />

          <div className="image-preview-wrapper">
            <canvas
              ref={canvasRef}
              className="display-canvas active"
            />
          </div>

          {/* Processing */}
          {isProcessing && (
            <p className="processing-text">
              <ScanFace size={17} />
              Analyzing your image...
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

          {/* Reset */}
          <button
            className="btn-secondary"
            onClick={() => {
              setImageSrc(null);
              setResult(null);
            }}
          >
            <RotateCcw size={17} />
            Analyze Another Image
          </button>

        </div>
      )}

    </div>
  );
}

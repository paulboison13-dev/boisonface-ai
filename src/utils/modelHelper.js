// src/utils/modelHelper.js
import * as ort from 'onnxruntime-web';

// In production (Vercel), ONNX runtime needs to know where its WASM files are.
// We'll use a CDN for production, but keep local paths for development.
if (import.meta.env.PROD) {
  ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.17.0/dist/';
} else {
  ort.env.wasm.wasmPaths = '/node_modules/onnxruntime-web/dist/';
}

// Your Hugging Face Model URL
const MODEL_URL = 'https://huggingface.co/Paulboison/BoisonFace-AI/resolve/main/paulboison.onnx';

export async function loadModel() {
  try {
    console.log("Downloading model from Hugging Face...");
    const session = await ort.InferenceSession.create(MODEL_URL, {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all'
    });
    console.log("Model loaded successfully!");
    return session;
  } catch (error) {
    console.error("Failed to load model:", error);
    throw error;
  }
}

// Takes an image element (or video element) and returns the best detection
export async function runInference(session, sourceElement, width, height) {
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = 640;
  tempCanvas.height = 640;
  const ctx = tempCanvas.getContext('2d');
  ctx.drawImage(sourceElement, 0, 0, 640, 640);

  const imageData = ctx.getImageData(0, 0, 640, 640);
  const { data } = imageData;
  const float32Data = new Float32Array(3 * 640 * 640);
  
  for (let i = 0; i < data.length; i += 4) {
    const pixelIndex = i / 4;
    float32Data[pixelIndex] = data[i] / 255.0;                 
    float32Data[pixelIndex + 640 * 640] = data[i + 1] / 255.0; 
    float32Data[pixelIndex + 2 * 640 * 640] = data[i + 2] / 255.0; 
  }

  const tensor = new ort.Tensor('float32', float32Data, [1, 3, 640, 640]);
  const feeds = { [session.inputNames[0]]: tensor };
  const results = await session.run(feeds);
  const output = results[session.outputNames[0]].data;

  const numBoxes = 8400;
  let bestDetection = null;

  for (let i = 0; i < numBoxes; i++) {
    const confPaul = output[i + (4 * numBoxes)]; 
    const confOther = output[i + (5 * numBoxes)];

    // Rule: > 76% confidence, strictly Paul, and strictly better than the current best
    if (confPaul > 0.76 && confPaul > confOther) {
      if (!bestDetection || confPaul > bestDetection.confidence) {
        bestDetection = {
          confidence: confPaul,
          x: output[i],
          y: output[i + numBoxes],
          w: output[i + (2 * numBoxes)],
          h: output[i + (3 * numBoxes)]
        };
      }
    }
  }

  return bestDetection;
}
# 🧠 BoisonFace AI - Real-Time Personal Face Detection

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)
![ONNX](https://img.shields.io/badge/ONNX-005CED?style=for-the-badge&logo=onnx&logoColor=white)
![Ultralytics](https://img.shields.io/badge/Ultralytics-YOLO-blue?style=for-the-badge)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

**BoisonFace AI** is a premium, browser-based computer vision application designed to detect a specific individual in real-time. Unlike standard facial recognition that detects "any face," this model was custom-trained to specifically identify **Paul Boison** while actively ignoring other people to prevent false positives.

🔴 **[View the Live Application Here](https://boisonface-ai.vercel.app/)**

---

## ✨ Features

*   **Real-Time Webcam Detection:** Live face tracking with a dynamic telemetry panel and detection counter.
*   **Image Analysis:** Upload static images to analyze and draw optimized bounding boxes.
*   **Zero-Server Privacy:** 100% of the AI inference happens locally in the user's browser using WebAssembly. No images are ever sent to a server.
*   **Strict Logic Rules:**
    *   **Confidence Threshold:** Detections only render if confidence is > 76%.
    *   **Class Filtering:** The UI completely ignores "Other Persons."
    *   **Single-Target Tracking:** Scans 8,400 anchor boxes but only draws the single highest-confidence bounding box to prevent duplicate detections.
*   **Premium UI:** A sleek, dark-mode glassmorphism dashboard utilizing a custom color palette (Orange, Sea Blue, Lime, Pink, White).

---

## 🛠️ Tech Stack

*   **AI Model:** Ultralytics YOLO26
*   **Inference Engine:** ONNX Runtime Web (`onnxruntime-web`)
*   **Frontend Framework:** React.js (via Vite)
*   **Icons:** Lucide React
*   **Model Hosting:** Hugging Face (CDN)
*   **Deployment:** Vercel

---

## 📊 Model Training & Performance

To ensure the model learned the specific facial features of the target, a two-class dataset was created: `Paul_Boison` (Class 0) and `Other_Person` (Class 1).

### Dataset Split
*   **Total Images:** 1,002 (Target) + 350 (Other Persons)
*   **Training:** 802 images
*   **Validation:** 110 images
*   **Testing:** 90 images

### Evaluation Metrics
*   **mAP50:** 94.41%
*   **mAP50-95:** 59.53%
*   **Precision:** 96.92%
*   **Recall:** 91.54%

### Optimization
The model was exported to ONNX format and quantized to FP16. This compressed the model from **212MB down to just 4.8MB**, allowing it to load rapidly in the browser without freezing the main thread.

---

## 🚀 Local Installation & Setup

If you want to run this project locally on your machine, follow these steps:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/paulboison13-dev/boisonface-ai.git
   cd boisonface-ai
# 🧠 EnsemBrain AI
### AI-Powered Brain Tumor Detection, Segmentation & Clinical Decision Support

[![Python](https://img.shields.io/badge/Python-3.11-blue.svg)]()
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-green)]()
[![React](https://img.shields.io/badge/React-Frontend-61DAFB)]()
[![TensorFlow](https://img.shields.io/badge/TensorFlow-DeepLearning-orange)]()
[![License](https://img.shields.io/badge/License-MIT-blue.svg)]()

An end-to-end AI platform that assists clinicians and patients by combining **Deep Learning**, **Explainable AI**, **Medical Image Segmentation**, and **Generative AI** into a single workflow.

Users can upload MRI scans, receive AI-powered tumor classification, visualize Grad-CAM explanations, generate clinical reports, and securely manage their medical history.

---

# 🚀 Live Demo

### Frontend
https://ensem-brain-fhqcv4h9l-aaryad10s-projects.vercel.app/

### Backend
https://ensembrain-ai.onrender.com/

---

# ⚠️ Deployment Note

The deployed application currently runs on free-tier infrastructure.

The trained ensemble models (~1GB) exceed the memory and storage limits provided by the hosting platform.

As a result:

- UI is fully accessible
- Backend APIs are deployed
- Live inference may not function on the hosted version
- Complete source code is available
- Project runs locally without these limitations

---

# 📸 Screenshots

> *(Add screenshots here)*

- Landing Page
- MRI Upload
- AI Prediction
- Grad-CAM Visualization
- Tumor Segmentation
- Clinical Report
- Doctor Consultation Dashboard

---

# 🎯 Features

## AI Diagnosis

- Brain Tumor Classification
- Ensemble Learning
- Multi-class Prediction
- Confidence Score

Supported Classes

- Glioma
- Meningioma
- Pituitary Tumor
- No Tumor

---

## Explainable AI

- Grad-CAM Heatmaps
- Prediction Explanation
- Visual Attention Maps

---

## Medical Image Processing

- U-Net Segmentation
- Tumor Mask Generation
- Area Estimation
- Tumor Coverage

---

## AI Generated Clinical Report

Automatically generates

- Diagnosis Summary
- Clinical Findings
- Suggested Next Steps
- Confidence Analysis

---

## Doctor Consultation

- Browse Specialists
- Appointment Booking
- Secure Report Sharing

---

## Medical History

- Previous MRI Reports
- AI Predictions
- Clinical Reports
- Consultation History

---

# 🏗 System Architecture

```text

              React Frontend
                     │
                     ▼
               FastAPI Backend
                     │
     ┌───────────────┼───────────────┐
     ▼               ▼               ▼

Classification    Segmentation     Gemini AI
ResNet50          U-Net            Clinical Report
EfficientNetB2

     ▼               ▼               ▼

 Prediction     Tumor Mask     AI Summary

         ▼

 PostgreSQL / Database

```

---

# 🧠 AI Pipeline

```
MRI Upload

↓

Preprocessing

↓

Ensemble Classification

↓

Grad-CAM Generation

↓

Tumor Segmentation

↓

Tumor Metrics Extraction

↓

Clinical Report Generation

↓

Doctor Consultation
```

---

# 🛠 Tech Stack

## Frontend

- React
- TypeScript
- Tailwind CSS

## Backend

- FastAPI
- Python

## AI

- TensorFlow
- ResNet50
- EfficientNetB2
- U-Net
- Grad-CAM

## Database

- PostgreSQL
- Supabase

## APIs

- Gemini API

---

# 📊 AI Models

## Classification

Model Ensemble

- ResNet50
- EfficientNetB2

Technique

Soft Voting Ensemble

Output

- Glioma
- Meningioma
- Pituitary
- No Tumor

---

## Segmentation

Model

U-Net

Outputs

- Tumor Mask
- Area
- Coverage
- Shape

---

# 🔬 Explainable AI

Unlike traditional black-box medical AI systems, EnsemBrain provides explainability through Grad-CAM visualization.

Clinicians can inspect the regions responsible for the model's prediction before making decisions.

---

# 📁 Project Structure

```
EnsemBrain-AI/

frontend/

backend/

models/

classification/

segmentation/

api/

utils/

reports/

assets/

README.md

```

---

# ⚙️ Local Setup

Clone repository

```bash
git clone https://github.com/aaryad10/EnsemBrain-AI.git
```

Install Backend

```bash
pip install -r requirements.txt
```

Run Backend

```bash
uvicorn main:app --reload
```

Frontend

```bash
npm install
npm run dev
```

---

# 📈 Future Roadmap

- Multi-modal Diagnosis
- DICOM Support
- 3D MRI Analysis
- Multi-language Reports
- PACS Integration
- Federated Learning
- Hospital Dashboard

---

# 👨‍💻 Author

### Aarya Deshpande

B.Tech Computer Science (Artificial Intelligence)

- GitHub: https://github.com/aaryad10
- LinkedIn: https://linkedin.com/in/aarya-d10

---

# 📜 License

MIT License

---

# ⭐ If you found this project interesting, consider giving it a star.

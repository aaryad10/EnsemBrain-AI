# 🧠 EnsemBrain – Brain Tumor Detection and Analysis

A deep learning-based web application that detects and analyzes brain tumors using ensemble models (EfficientNet + ResNet).
It features a FastAPI backend with TensorFlow and a modern Next.js frontend.

---

## ✨ Features

- 🧬 **Deep Learning Ensemble:** Combines EfficientNet and ResNet models for improved accuracy.
- 📊 **Interactive Frontend:** Built with Next.js + TailwindCSS.
- ⚡ **FastAPI Backend:** Handles model inference and PDF report generation.
- 🧾 **Automatic Report Generator:** Uses `reportlab` to create detailed diagnostic reports.
- ☁️ **Upload & Analyze:** Users can upload MRI images and get instant predictions.
- 🔐 **User Management & Admin Dashboard:** For secure analysis history and access control.

---

## 📁 Project Structure

```
PROJECT
├── Backend/
│   ├── main.py
│   ├── models/
│   ├── utils.py
│   ├── requirements.txt
│   └── ...
│
├── Frontend/
│   ├── app/
│   ├── components/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── Final_Ensemble_model/
│   └── trained models (.h5)   [not tracked in repo — see Model Files section]
│
└── BrainTumor-Dataset/
    ├── Training/
    └── Testing/                [not tracked in repo]
```

---

## 🧠 Model Files

The trained model weight files (`.h5` / `.keras`) are **not included in this repository** due to file size limits. Download them from [add your shared drive link here] and place them in `Backend/models/` before running the backend.

---

## 🚀 How to Run

### 🖥️ Backend (FastAPI)

```bash
cd Backend
.\venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

Create a `.env` file inside `Backend/` (not committed to git) with the required environment variables — ask a teammate for the values, or check `.env.example` if one is provided.

### 🖥️ Frontend (Next.js)

```bash
cd Frontend
npm install
npm run dev
```

Then visit: http://localhost:3000

---

## 🗄️ Data Model (CSV-backed storage)

The backend persists data using CSV files in `Backend/`. Schemas below use placeholder example values only — no real user data.

**1. `users.csv`**
```
email,password_hash,role,name,age,gender,phone,location,registration_date
jane.doe@example.com,<hashed_password>,patient,Jane Doe,28,Female,0000000000,Pune,2026-01-01 10:00:00
```

**2. `doctors.csv`**
```
doctor_id,email,password_hash,name,specialization,location,city,state,experience_years,qualification,consultation_fee,available,phone,registration_date,verified
DOC-EXAMPLE1,doctor.example@example.com,<hashed_password>,Dr. John Smith,Neurosurgeon,Example Hospital,Pune,Maharashtra,10,"MBBS, MD",1000.0,True,0000000000,2026-01-01 10:00:00,False
```

**3. `consultations.csv`**
```
consultation_id,patient_name,patient_email,patient_age,patient_gender,patient_phone,doctor_id,tumor_type,confidence,report_id,status,created_at,free_until,is_paid,session_id
CONS-EXAMPLE1,Jane Doe,jane.doe@example.com,28,Female,0000000000,DOC-EXAMPLE1,meningioma,0.80,,active,2026-01-01 10:00:00,2026-01-04 10:00:00,False,<session_uuid>
```

**4. `messages.csv`**
```
message_id,consultation_id,sender_type,sender_id,message,timestamp,read
MSG-EXAMPLE1,CONS-EXAMPLE1,patient,jane.doe@example.com,Hello,2026-01-01 10:01:00,True
```

**5. `patient_scans.csv`**
```
scan_id,patient_email,session_id,predicted_class,confidence,heatmap_path,segmentation_path,report_id,scan_date,tumor_metrics
SCAN-EXAMPLE1,jane.doe@example.com,<session_uuid>,meningioma,0.80,uploads/<file>_heatmap.png,uploads/<file>_segmentation.png,,2026-01-01 10:00:00,"{...tumor metrics JSON...}"
```

**6. `doctor_availability.csv`**
```
doctor_id,day_of_week,start_time,end_time,break_start,break_end,slot_duration_minutes
DOC-EXAMPLE1,0,09:00,18:00,13:00,14:00,30
```

**7. `appointments.csv`**
```
appointment_id,consultation_id,doctor_id,patient_email,patient_name,appointment_date,appointment_time,duration_minutes,status,created_at,notes
APT-EXAMPLE1,CONS-EXAMPLE1,DOC-EXAMPLE1,jane.doe@example.com,Jane Doe,2026-01-02,11:30,30,completed,2026-01-01 10:00:00,Example note
```

**8. `chat_history.csv`**
```
session_id,patient_email,role,content,timestamp
<session_uuid>,jane.doe@example.com,assistant,"Example assistant response text...",2026-01-01 10:00:00
```

> ⚠️ **Note on real data:** Any real patient/doctor data generated locally while testing (in `users.csv`, `consultations.csv`, `chat_history.csv`, `Backend/reports/`, `Backend/uploads/`, etc.) should **never** be committed to git — these files are gitignored intentionally. Treat all locally generated data as confidential.

---

## 🤝 Contributing

This is a team project — pull the repo, install dependencies per the steps above, and request the `.env` values and model files from a teammate before running locally.
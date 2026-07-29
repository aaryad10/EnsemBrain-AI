🧠 EnsemBrain – Brain Tumor Detection and Analysis

A deep learning-based web application that detects and analyzes brain tumors using ensemble models (EfficientNet + ResNet).  
It features a FastAPI backend with TensorFlow and a modern Next.js frontend.

---

✨ Features

- 🧬 **Deep Learning Ensemble:** Combines EfficientNet and ResNet models for improved accuracy.  
- 📊 **Interactive Frontend:** Built with Next.js + TailwindCSS.  
- ⚡ **FastAPI Backend:** Handles model inference and PDF report generation.  
- 🧾 **Automatic Report Generator:** Uses `reportlab` to create detailed diagnostic reports.  
- ☁️ **Upload & Analyze:** Users can upload MRI images and get instant predictions.  
- 🔐 **User Management & Admin Dashboard:** For secure analysis history and access control.

---

📁 Project Structure

PROJECT
├── Backend/
│ ├── main.py
│ ├── models/
│ ├── utils.py
│ ├── requirements.txt
│ └── ...
│
├── Frontend/
│ ├── app/
│ ├── components/
│ ├── public/
│ ├── package.json
│ └── ...
│
├── Final_Ensemble_model/
│ └── trained models (.h5)
│
└── BrainTumor-Dataset/
├── Training/
└── Testing/

---

🚀 How to Run

🖥️ Backend (FastAPI)

cd Backend
.\venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --reload

🖥️ Frontend (Next.js)

cd Frontend
npm install
npm run dev

---

Then visit: http://localhost:3000

---

Databases 

1. Users.csv

Example data :

email,password_hash,role,name,age,gender,phone,location,registration_date

meows@gmail.com,c775e7b757ede630cd0aa1113bd102661ab38829ca52a6422ab782862f268646,patient,Meow,20,Female,01234567890,Pune,2025-11-01 19:14:05
squeeze@gmail.com,9a900403ac313ba27a1bc81f0932652b8020dac92c234d98fa0b06bf0040ecfd,patient,Squeeze,13,Other,5432109876,"Mumbai, Maharashtra",2025-11-02 21:45:45


2. doctors.csv

Example data : 

doctor_id,email,password_hash,name,specialization,location,city,state,experience_years,qualification,consultation_fee,available,phone,registration_date,verified

DOC-ACDCEAD7,shubham@gmail.com,c775e7b757ede630cd0aa1113bd102661ab38829ca52a6422ab782862f268646,Shubham Devkar,Neurosurgeon,City Hospital,Pune,Maharashtra,10,"MBBS, MD",1000.0,True,1234567890,2025-10-31 20:48:46,False


3. consultations.csv

Example data : 

consultation_id,patient_name,patient_email,patient_age,patient_gender,patient_phone,doctor_id,tumor_type,confidence,report_id,status,created_at,free_until,is_paid,session_id

CONS-20251031205839,Aarya Deshpande,patient@example.com,20,Female,1234567890,DOC-ACDCEAD7,meningioma,0.801733136177063,,active,2025-10-31 20:58:39,2025-11-03 20:58:39,False,d5529a1d-117a-4e38-acd1-34ca89d5e14b
CONS-20251031211127,Aarya Deshpande,patient@example.com,20,Female,1234567890,DOC-ACDCEAD7,meningioma,0.801733136177063,,active,2025-10-31 21:11:27,2025-11-03 21:11:27,False,d5529a1d-117a-4e38-acd1-34ca89d5e14b

4. messages.csv

Example data : 

message_id,consultation_id,sender_type,sender_id,message,timestamp,read

MSG-20251031205904061285,CONS-20251031205839,patient,patient@example.com,hii,2025-10-31 20:59:04,True
MSG-20251031205914754753,CONS-20251031205839,patient,patient@example.com,hii,2025-10-31 20:59:14,True
MSG-20251031205949605940,CONS-20251031205839,doctor,DOC-ACDCEAD7,hi,2025-10-31 20:59:49,True

5. patient_scans.csv

Example data :

scan_id,patient_email,session_id,predicted_class,confidence,heatmap_path,segmentation_path,report_id,scan_date,tumor_metrics

SCAN-20251101-15BFEAC0,meows@gmail.com,583a7870-8a30-4795-9718-7284fb2a0440,meningioma,0.801733136177063,uploads\c046bbb3-6fec-473c-aff2-368e6276847e_heatmap.png,uploads\c046bbb3-6fec-473c-aff2-368e6276847e_segmentation.png,,2025-11-01 19:22:45,"{""area"": 2380.5, ""perimeter"": 186.6101714372635, ""max_diameter"": 57.0, ""volume"": 87370.75306159617, ""complexity"": 1.164106123880096, ""coverage_percent"": 3.75823974609375, ""shape_descriptors"": {""circularity"": 0.8590282101316399, ""aspect_ratio"": 1.0363636363636364, ""extent"": 0.7593301435406699, ""bounding_box"": {""x"": 80, ""y"": 177, ""width"": 57, ""height"": 55}}}"
SCAN-20251102-2423D445,meows@gmail.com,b5bd7695-77f7-4cfd-943f-7e14d28f880c,meningioma,0.801733136177063,uploads\faef1277-4dea-4826-b499-d7b8ba4f1a61_heatmap.png,uploads\faef1277-4dea-4826-b499-d7b8ba4f1a61_segmentation.png,,2025-11-02 09:39:33,"{""area"": 2380.5, ""perimeter"": 186.6101714372635, ""max_diameter"": 57.0, ""volume"": 87370.75306159617, ""complexity"": 1.164106123880096, ""coverage_percent"": 3.75823974609375, ""shape_descriptors"": {""circularity"": 0.8590282101316399, ""aspect_ratio"": 1.0363636363636364, ""extent"": 0.7593301435406699, ""bounding_box"": {""x"": 80, ""y"": 177, ""width"": 57, ""height"": 55}}}"
SCAN-20251102-9F7752DD,meows@gmail.com,1c7e1d52-4568-4e8e-9d32-b1b046f336b1,glioma,0.9758920073509216,uploads\eb8c1459-7b21-40ba-8e50-566ca0c90a3b_heatmap.png,uploads\eb8c1459-7b21-40ba-8e50-566ca0c90a3b_segmentation.png,,2025-11-02 10:26:14,"{""area"": 986.0, ""perimeter"": 119.396968126297, ""max_diameter"": 37.0, ""volume"": 23290.519339081384, ""complexity"": 1.1505349573838697, ""coverage_percent"": 1.5838623046875, ""shape_descriptors"": {""circularity"": 0.8691609008333291, ""aspect_ratio"": 1.0, ""extent"": 0.7202337472607743, ""bounding_box"": {""x"": 81, ""y"": 99, ""width"": 37, ""height"": 37}}}"
SCAN-20251102-61B1C430,meows@gmail.com,6ed38a07-b618-4351-9d84-aea554bdd058,no_tumor,0.9292531609535217,uploads\856655ed-0b55-4419-b94e-664fc4d50b97_heatmap.png,uploads\856655ed-0b55-4419-b94e-664fc4d50b97_segmentation.png,,2025-11-02 16:34:09,"{""area"": 0, ""perimeter"": 0, ""max_diameter"": 0, ""volume"": 0, ""complexity"": 0, ""coverage_percent"": 0, ""shape_descriptors"": {}}"

6. doctor_availability.csv

Example data :

doctor_id,day_of_week,start_time,end_time,break_start,break_end,slot_duration_minutes

DOC-5919EE2B,0,09:00,18:00,13:00,14:00,30
DOC-5919EE2B,1,09:00,18:00,13:00,14:00,30
DOC-5919EE2B,2,09:00,18:00,13:00,14:00,30
DOC-5919EE2B,3,09:00,18:00,13:00,14:00,30
DOC-5919EE2B,4,09:00,18:00,13:00,14:00,30

7. appointments.csv

Example data :

appointment_id,consultation_id,doctor_id,patient_email,patient_name,appointment_date,appointment_time,duration_minutes,status,created_at,notes

APT-20251102220317,CONS-20251102220238,DOC-5919EE2B,squeeze@gmail.com,Squeeze,2025-11-03,11:30,30,completed,2025-11-02 22:03:17,Consultation for pituitary

8. chat_history.csv

Example data :

session_id,patient_email,role,content,timestampb5bd7695-77f7-4cfd-943f-7e14d28f880c,meows@gmail.com,assistant,"It sounds like you've just received some important information from an MRI scan, and I understand this can be a very concerning and anxious time. As an AI assistant, I'm here to provide guidance and support based on the information you've shared, but it's crucial to remember that I cannot provide a definitive medical diagnosis. A team of qualified medical professionals is essential for that.
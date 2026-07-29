from fastapi import FastAPI, File, UploadFile, Form, HTTPException, Depends
from fastapi.responses import JSONResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pathlib import Path
import shutil
import uuid
import csv
from utils import predict_ensemble_with_symptom_fusion
from utils import predict_ensemble_with_clinical_insights
from report_generator import ReportGenerator
from dotenv import load_dotenv
import os
import google.generativeai as genai
from pydantic import BaseModel
import re
from typing import List, Dict, Optional
import logging
import hashlib
from datetime import datetime
import json

from download_models import download_models
download_models()

from database import (
    create_doctor, get_doctor_by_email, get_doctor_by_id, get_all_doctors,
    match_doctors, create_consultation, get_consultation, get_consultations_by_doctor,
    get_consultations_by_patient, is_consultation_free, create_message, get_messages,
    mark_messages_read,
    create_doctor_availability, get_doctor_availability,
    create_appointment, get_appointments_by_doctor, get_appointments_by_patient,
    get_booked_slots, update_appointment_status
)

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(title="Brain Tumor Detection API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security setup
security = HTTPBearer()

# Define directories
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

REPORTS_DIR = Path("reports")
REPORTS_DIR.mkdir(exist_ok=True)

MODELS_DIR = Path("models")
MODELS_DIR.mkdir(exist_ok=True)

# In-memory storage
session_predictions: Dict[str, Dict] = {}
tokens: Dict[str, Dict[str, str]] = {}

# Gemini API setup
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
genai.configure(api_key=GOOGLE_API_KEY)
model = genai.GenerativeModel("gemini-2.5-flash")

# CSV files
USERS_CSV = Path("users.csv")
PATIENT_SCANS_CSV = Path("patient_scans.csv")

# Initialize users.csv
if not USERS_CSV.exists():
    with USERS_CSV.open("w", newline='') as f:
        writer = csv.writer(f)
        writer.writerow(["email", "password_hash", "role", "name", "age", "gender", "phone", "location", "registration_date"])

# Initialize patient_scans.csv
if not PATIENT_SCANS_CSV.exists():
    with PATIENT_SCANS_CSV.open("w", newline='') as f:
        writer = csv.writer(f)
        writer.writerow(["scan_id", "patient_email", "session_id", "predicted_class", "confidence", 
                        "heatmap_path", "segmentation_path", "report_id", "scan_date", "tumor_metrics"])

# Chat history CSV
CHAT_HISTORY_CSV = Path("chat_history.csv")
if not CHAT_HISTORY_CSV.exists():
    with CHAT_HISTORY_CSV.open("w", newline='') as f:
        writer = csv.writer(f)
        writer.writerow(["session_id", "patient_email", "role", "content", "timestamp"])

# ============================================================================
# AUTHENTICATION
# ============================================================================
class User(BaseModel):
    email: str
    role: str

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    """Extract user from token"""
    token = credentials.credentials
    user_data = tokens.get(token)
    
    if not user_data:
        raise HTTPException(status_code=401, detail="Invalid authentication token")
    
    return User(email=user_data["email"], role=user_data["role"])

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================
def save_chat_message(session_id: str, patient_email: str, role: str, content: str):
    """Save chat message to CSV"""
    with CHAT_HISTORY_CSV.open("a", newline='') as f:
        writer = csv.writer(f)
        writer.writerow([session_id, patient_email, role, content, datetime.now().isoformat()])

def get_chat_history(session_id: str):
    """Get chat history for a session"""
    messages = []
    if not CHAT_HISTORY_CSV.exists():
        return messages
    
    with CHAT_HISTORY_CSV.open("r", newline='') as f:
        reader = csv.DictReader(f)
        for row in reader:
            if row["session_id"] == session_id:
                messages.append({
                    "role": row["role"],
                    "content": row["content"],
                    "timestamp": row["timestamp"]
                })
    return messages

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def read_users():
    users = []
    with USERS_CSV.open("r", newline='') as f:
        reader = csv.DictReader(f)
        for row in reader:
            users.append(row)
    return users

def write_users(users):
    fieldnames = ["email", "password_hash", "role", "name", "age", "gender", "phone", "location", "registration_date"]
    with USERS_CSV.open("w", newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(users)

def get_user_by_email(email: str):
    users = read_users()
    return next((u for u in users if u["email"] == email), None)

def read_patient_scans():
    scans = []
    with PATIENT_SCANS_CSV.open("r", newline='') as f:
        reader = csv.DictReader(f)
        for row in reader:
            scans.append(row)
    return scans

def write_patient_scan(scan_data):
    fieldnames = ["scan_id", "patient_email", "session_id", "predicted_class", "confidence",
                 "heatmap_path", "segmentation_path", "report_id", "scan_date", "tumor_metrics"]
    
    with PATIENT_SCANS_CSV.open("a", newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writerow(scan_data)

def get_patient_scans(patient_email: str):
    scans = read_patient_scans()
    return [s for s in scans if s["patient_email"] == patient_email]

# ============================================================================
# PYDANTIC MODELS
# ============================================================================
class RegisterRequest(BaseModel):
    email: str
    password: str
    role: str
    name: str
    age: int
    gender: str
    phone: str
    location: str

class LoginRequest(BaseModel):
    email: str
    password: str

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None
    conversation_history: list

class ReportRequest(BaseModel):
    session_id: str
    patient_email: str

class DoctorRegisterRequest(BaseModel):
    email: str
    password: str
    name: str
    specialization: str
    location: str
    city: str
    state: str
    experience_years: int
    qualification: str
    consultation_fee: float
    phone: str
    availability: Optional[Dict] = None

class DoctorLoginRequest(BaseModel):
    email: str
    password: str

class ConsultationRequest(BaseModel):
    doctor_id: str
    patient_name: str
    patient_email: str
    patient_age: int
    patient_gender: str
    patient_phone: str
    tumor_type: str
    confidence: float
    session_id: str
    report_id: Optional[str] = None

class MessageRequest(BaseModel):
    consultation_id: str
    sender_type: str
    sender_id: str
    message: str

class UpdateProfileRequest(BaseModel):
    email: str
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None

class AppointmentRequest(BaseModel):
    consultation_id: str
    doctor_id: str
    patient_email: str
    patient_name: str
    appointment_date: str
    appointment_time: str
    duration_minutes: int = 30
    notes: Optional[str] = None

# ============================================================================
# API ENDPOINTS
# ============================================================================

@app.get("/")
async def root():
    return {
        "status": "success",
        "message": "Brain Tumor Detection API is running!",
        "version": "3.0",
        "features": ["classification", "segmentation", "grad-cam", "chat", "reports", "patient-profiles"],
        "endpoints": {
            "docs": "/docs",
            "upload": "/upload",
            "chat": "/chat",
            "register": "/register",
            "login": "/login",
            "generate-report": "/generate-report",
            "patient-profile": "/patient/profile/{email}",
            "patient-scans": "/patient/scans/{email}"
        }
    }

@app.post("/register")
async def register_user(request: RegisterRequest):
    users = read_users()
    if any(user["email"] == request.email for user in users):
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_pw = hash_password(request.password)
    
    new_user = {
        "email": request.email,
        "password_hash": hashed_pw,
        "role": request.role,
        "name": request.name,
        "age": str(request.age),
        "gender": request.gender,
        "phone": request.phone,
        "location": request.location,
        "registration_date": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }
    
    users.append(new_user)
    write_users(users)

    token = str(uuid.uuid4())
    tokens[token] = {"email": request.email, "role": request.role}
    
    logger.info(f"Patient registered: {request.email}")
    
    return JSONResponse(content={
        "status": "success",
        "message": "User registered successfully",
        "token": token,
        "role": request.role,
        "user_details": {
            "email": request.email,
            "name": request.name,
            "age": request.age,
            "gender": request.gender,
            "phone": request.phone,
            "location": request.location
        }
    })

@app.post("/login")
async def login_user(request: LoginRequest):
    users = read_users()
    user = next((u for u in users if u["email"] == request.email and u["password_hash"] == hash_password(request.password)), None)
    if not user:
        raise HTTPException(status_code=400, detail="Invalid email or password")

    token = str(uuid.uuid4())
    tokens[token] = {"email": request.email, "role": user["role"]}
    
    user_details = None
    if user["role"] == "patient":
        user_details = {
            "email": user["email"],
            "name": user.get("name", ""),
            "age": user.get("age", ""),
            "gender": user.get("gender", ""),
            "phone": user.get("phone", ""),
            "location": user.get("location", "")
        }
    
    return JSONResponse(content={
        "status": "success",
        "token": token,
        "role": user["role"],
        "user_details": user_details
    })

@app.get("/patient/profile/{email}")
async def get_patient_profile(email: str):
    """Get patient profile details"""
    user = get_user_by_email(email)
    if not user or user["role"] != "patient":
        raise HTTPException(status_code=404, detail="Patient not found")
    
    return JSONResponse(content={
        "status": "success",
        "profile": {
            "email": user["email"],
            "name": user.get("name", ""),
            "age": user.get("age", ""),
            "gender": user.get("gender", ""),
            "phone": user.get("phone", ""),
            "location": user.get("location", ""),
            "registration_date": user.get("registration_date", "")
        }
    })

@app.put("/patient/profile")
async def update_patient_profile(request: UpdateProfileRequest):
    """Update patient profile"""
    users = read_users()
    user_index = next((i for i, u in enumerate(users) if u["email"] == request.email), None)
    
    if user_index is None:
        raise HTTPException(status_code=404, detail="User not found")
    
    if request.name:
        users[user_index]["name"] = request.name
    if request.age:
        users[user_index]["age"] = str(request.age)
    if request.gender:
        users[user_index]["gender"] = request.gender
    if request.phone:
        users[user_index]["phone"] = request.phone
    if request.location:
        users[user_index]["location"] = request.location
    
    write_users(users)
    
    return JSONResponse(content={
        "status": "success",
        "message": "Profile updated successfully"
    })

@app.get("/patient/scans/{email}")
async def get_patient_scan_history(email: str):
    """Get all MRI scans for a patient"""
    scans = get_patient_scans(email)
    
    for scan in scans:
        try:
            scan["tumor_metrics"] = json.loads(scan["tumor_metrics"]) if scan["tumor_metrics"] else {}
        except:
            scan["tumor_metrics"] = {}
    
    return JSONResponse(content={
        "status": "success",
        "scans": scans,
        "count": len(scans)
    })

@app.post("/upload")
async def upload_mri(
    file: UploadFile = File(...), 
    patient_email: str = Form(...),
    symptoms: Optional[str] = Form(None)
):
    """Upload MRI scan with optional symptoms"""
    try:
        allowed_extensions = {".jpg", ".jpeg", ".png", ".webp"}
        file_extension = Path(file.filename).suffix.lower()
        if file_extension not in allowed_extensions:
            raise HTTPException(status_code=400, detail="Invalid file type")

        user = get_user_by_email(patient_email)
        if not user:
            raise HTTPException(status_code=404, detail="Patient not found")

        file_id = str(uuid.uuid4())
        session_id = str(uuid.uuid4())
        scan_id = f"SCAN-{datetime.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:8].upper()}"
        
        original_file_path = UPLOAD_DIR / f"{file_id}_original{file_extension}"
        
        with original_file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        logger.info(f"📁 File saved: {original_file_path}")

        symptoms_data = None
        if symptoms:
            try:
                symptoms_data = {"symptoms": json.loads(symptoms)}
                logger.info(f"✅ Symptoms received: {len(symptoms_data['symptoms'])} symptoms")
            except json.JSONDecodeError as e:
                logger.warning(f"⚠️ Failed to parse symptoms: {e}")
                symptoms_data = None
        else:
            logger.info("ℹ️ No symptoms provided")

        logger.info("🧠 Starting AI prediction...")
        result = predict_ensemble_with_symptom_fusion(str(original_file_path), symptoms_data)
        
        logger.info("✅ Prediction completed")
        
        if result.get("symptom_fusion", {}).get("enabled"):
            confidence = result["symptom_fusion"]["final_confidence"]
            predicted_class = result["symptom_fusion"]["final_prediction"]
            logger.info(f"🔗 Fusion: {predicted_class} ({confidence*100:.1f}%)")
        else:
            confidence = result["confidence"]
            predicted_class = result["predicted_class"]
            logger.info(f"📊 Image-only: {predicted_class} ({confidence*100:.1f}%)")

        session_predictions[session_id] = {
            "predicted_class": predicted_class,
            "confidence": confidence,
            "timestamp": datetime.now().isoformat(),
            "heatmap": result["heatmap"],
            "labeled_heatmap": result.get("labeled_heatmap"),
            "integrated_gradients": result.get("integrated_gradients"),
            "segmentation": result["segmentation"],
            "tumor_metrics": result["tumor_metrics"],
            "probabilities": result["probabilities"],
            "patient_email": patient_email,
            "affected_regions": result["affected_regions"],
            "growth_risk": result["growth_risk"],
            "clinical_summary": result["clinical_summary"],  # ← ADD THIS LINE
            "patient_explanation": result["patient_explanation"],
            "tumor_characteristics": result["tumor_characteristics"],
            "symptom_fusion": result.get("symptom_fusion", {"enabled": False})
        }
        
        recommendations = result["patient_explanation"]["simple_explanation"] + " " + \
                         result["patient_explanation"]["next_steps"]
        
        if result.get("symptom_fusion", {}).get("enabled"):
            recommendations += "\n\n" + result["symptom_fusion"]["fusion_explanation"]

        save_chat_message(session_id, patient_email, "assistant", recommendations)

        scan_data = {
            "scan_id": scan_id,
            "patient_email": patient_email,
            "session_id": session_id,
            "predicted_class": predicted_class,
            "confidence": str(confidence),
            "heatmap_path": "",
            "segmentation_path": "",
            "report_id": "",
            "scan_date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "tumor_metrics": json.dumps(result["tumor_metrics"])
        }
        write_patient_scan(scan_data)

        logger.info(f"✅ Response ready for session {session_id}")

        response_content = {
            "status": "success",
            "session_id": session_id,
            "scan_id": scan_id,
            "prediction": {
                "predicted_class": predicted_class,
                "confidence": confidence,
                "heatmap": result["heatmap"],
                "labeled_heatmap": result.get("labeled_heatmap"),
                "integrated_gradients": result.get("integrated_gradients"),
                "segmentation": result["segmentation"],
                "tumor_metrics": result["tumor_metrics"]
            },
            "clinical_insights": {
                "affected_regions": result["affected_regions"],
                "growth_risk": result["growth_risk"],
                "patient_explanation": result["patient_explanation"],
                "clinical_summary": result["clinical_summary"],  # ← ADD THIS LINE
                "tumor_characteristics": result["tumor_characteristics"],
                "symptom_fusion": result.get("symptom_fusion", {"enabled": False})
            },
            "recommendations": recommendations,
            "patient_details": {
                "name": user.get("name", ""),
                "age": user.get("age", ""),
                "gender": user.get("gender", ""),
                "phone": user.get("phone", ""),
                "location": user.get("location", ""),
                "email": patient_email
            }
        }
        return JSONResponse(content=response_content)

    except HTTPException as he:
        logger.error(f"❌ HTTP Exception: {he.status_code} - {he.detail}")
        raise he
    except Exception as e:
        logger.error(f"❌ Prediction failed: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# ============================================================================
# CHAT, REPORTS, AND DOCTOR ENDPOINTS
# ============================================================================

@app.get("/clinical-insights/{session_id}")
async def get_clinical_insights(session_id: str):
    """Get detailed clinical insights for doctors"""
    try:
        if session_id not in session_predictions:
            raise HTTPException(status_code=404, detail="Session not found")
        
        result = session_predictions[session_id]
        
        return JSONResponse(content={
            "status": "success",
            "session_id": session_id,
            "clinical_summary": result.get("clinical_summary", {}),
            "affected_regions": result.get("affected_regions", []),
            "growth_risk": result.get("growth_risk", {}),
            "tumor_characteristics": result.get("tumor_characteristics", {}),
            "tumor_metrics": result.get("tumor_metrics", {}),
            "confidence": result["confidence"],
            "predicted_class": result["predicted_class"],
            "probabilities": result["probabilities"],
            "labeled_heatmap": result.get("labeled_heatmap"),
            "integrated_gradients": result.get("integrated_gradients")
        })
        
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Get clinical insights failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/result/{session_id}")
async def get_prediction_result(session_id: str):
    """Fetch stored prediction by session_id"""
    try:
        if session_id not in session_predictions:
            raise HTTPException(status_code=404, detail="Session not found")
        
        result = session_predictions[session_id]
        logger.info(f"Retrieved result for session {session_id}")
        
        patient_email = result.get("patient_email", "")
        user = get_user_by_email(patient_email) if patient_email else None
        
        return JSONResponse(content={
            "status": "success",
            "session_id": session_id,
            "prediction": {
                "predicted_class": result["predicted_class"],
                "confidence": result["confidence"],
                "heatmap": result["heatmap"],
                "labeled_heatmap": result.get("labeled_heatmap"),
                "integrated_gradients": result.get("integrated_gradients"),
                "segmentation": result["segmentation"],
                "tumor_metrics": result["tumor_metrics"]
            },
            "clinical_insights": {
                "affected_regions": result.get("affected_regions", []),
                "growth_risk": result.get("growth_risk", {}),
                "patient_explanation": result.get("patient_explanation", {}),
                "clinical_summary": result.get("clinical_summary", {}),
                "tumor_characteristics": result.get("tumor_characteristics", {}),
                "symptom_fusion": result.get("symptom_fusion", {"enabled": False})
            },
            "patient_details": {
                "name": user.get("name", "") if user else "",
                "age": user.get("age", "") if user else "",
                "gender": user.get("gender", "") if user else "",
                "phone": user.get("phone", "") if user else "",
                "location": user.get("location", "") if user else "",
                "email": patient_email
            } if user else None,
            "recommendations": result.get("recommendations", "")
        })
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Result fetch failed: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve result")

def get_medical_assistant_response(
    predicted_class: str,
    confidence: float,
    conversation_history: list = None,
    user_message: str = None,
    patient_age: int = None,
    patient_gender: str = None
) -> str:
    system_prompt = f"""
You are an AI Medical Assistant for brain tumor scan analysis. 

PATIENT CONTEXT:
- Age: {patient_age if patient_age else 'Not provided'} years
- Gender: {patient_gender if patient_gender else 'Not provided'}

Provide clear, empathetic medical guidance. Never make definitive diagnoses.
    """

    full_prompt = system_prompt

    if not conversation_history or len(conversation_history) == 0:
        full_prompt += f"\n\nMRI scan predicts {predicted_class} with {confidence * 100:.2f}% confidence."

    if conversation_history:
        full_prompt += "\nConversation:\n" + "\n".join([f"{msg['role']}: {msg['content']}" for msg in conversation_history])

    if user_message:
        full_prompt += f"\nUser: {user_message}"

    try:
        response = model.generate_content(full_prompt)
        return response.text.strip()
    except Exception as e:
        logger.error(f"Gemini API error: {str(e)}")
        return f"Error: {str(e)}"

@app.post("/chat")
async def chat_with_assistant(request: ChatRequest):
    """Handle chatbot conversations"""
    try:
        predicted_class = "unknown"
        confidence = 0.0
        patient_age = None
        patient_gender = None
        patient_email = ""

        if request.session_id and request.session_id in session_predictions:
            result = session_predictions[request.session_id]
            predicted_class = result["predicted_class"]
            confidence = result["confidence"]
            
            patient_email = result.get("patient_email", "")
            if patient_email:
                user = get_user_by_email(patient_email)
                if user:
                    patient_age = int(user.get("age", 0))
                    patient_gender = user.get("gender", "")
            
            logger.info(f"Retrieved session {request.session_id}")
        else:
            for msg in request.conversation_history:
                if msg["role"] == "assistant":
                    match = re.search(
                        r"(?:predicts|detected) (?:a )?(glioma|meningioma|no_tumor|pituitary[_ ]tumor) with ([\d.]+)% confidence",
                        msg["content"],
                        re.IGNORECASE
                    )
                    if match:
                        predicted_class = match.group(1).replace(" ", "_").lower()
                        confidence = float(match.group(2)) / 100
                        break
            
            if predicted_class == "unknown":
                raise HTTPException(status_code=400, detail="No prior prediction found")

        response = get_medical_assistant_response(
            predicted_class=predicted_class,
            confidence=confidence,
            conversation_history=request.conversation_history,
            user_message=request.message,
            patient_age=patient_age,
            patient_gender=patient_gender
        )
        
        if request.session_id and patient_email:
            save_chat_message(request.session_id, patient_email, "user", request.message)
            save_chat_message(request.session_id, patient_email, "assistant", response)
        
        return JSONResponse(content={
            "status": "success",
            "response": response,
            "predicted_class": predicted_class,
            "confidence": confidence
        })
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Chat failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/chat/history/{session_id}")
async def get_session_chat_history(session_id: str):
    """Get chat history for a session - FIXED"""
    try:
        messages = get_chat_history(session_id)
        return JSONResponse(content={
            "status": "success",
            "messages": messages,
            "count": len(messages)
        })
    except Exception as e:
        logger.error(f"Get chat history failed: {str(e)}")
        return JSONResponse(
            status_code=200,
            content={
                "status": "success",
                "messages": [],
                "count": 0
            }
        )

@app.post("/generate-report")
async def generate_report(request: ReportRequest):
    """Generate PDF medical report"""
    try:
        logger.info(f"📋 Report request received:")
        logger.info(f"   - session_id: {request.session_id}")
        logger.info(f"   - patient_email: {request.patient_email}")
        
        session_id = request.session_id
        patient_email = request.patient_email
        
        if session_id not in session_predictions:
            logger.error(f"❌ Session {session_id} not found in memory")
            raise HTTPException(status_code=404, detail="Session not found")
        
        user = get_user_by_email(patient_email)
        if not user:
            logger.error(f"❌ Patient {patient_email} not found in database")
            raise HTTPException(status_code=404, detail="Patient not found")
        
        logger.info(f"✅ Patient found: {user.get('name', 'N/A')}")
        
        patient_data = {
            "name": user.get("name", ""),
            "age": user.get("age", ""),
            "gender": user.get("gender", ""),
            "phone": user.get("phone", ""),
            "location": user.get("location", ""),
            "email": patient_email
        }
        
        analysis_results = session_predictions[session_id]
        
        report_id = f"ENS-{datetime.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:8].upper()}"
        patient_data['report_id'] = report_id
        patient_data['scan_date'] = datetime.now().strftime('%B %d, %Y')
        
        report_filename = f"{report_id}_{patient_data.get('name', 'Patient').replace(' ', '_')}.pdf"
        report_path = REPORTS_DIR / report_filename
        
        logger.info(f"📄 Generating PDF at: {report_path}")
        report_gen = ReportGenerator()
        report_gen.generate_report(str(report_path), patient_data, analysis_results)
        
        logger.info(f"✅ Report generated successfully: {report_path}")
        
        return JSONResponse(content={
            "status": "success",
            "message": "Report generated successfully",
            "report_id": report_id,
            "download_url": f"/download-report/{report_filename}"
        })
        
    except HTTPException as he:
        logger.error(f"❌ HTTP Exception: {he.status_code} - {he.detail}")
        raise he
    except Exception as e:
        logger.error(f"❌ Report generation failed: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/download-report/{filename}")
async def download_report(filename: str):
    """Download generated PDF report"""
    report_path = REPORTS_DIR / filename
    
    if not report_path.exists():
        raise HTTPException(status_code=404, detail="Report not found")
    
    return FileResponse(
        path=str(report_path),
        filename=filename,
        media_type='application/pdf'
    )

@app.post("/doctor/register")
async def register_doctor(request: DoctorRegisterRequest):
    """Register a new doctor with availability"""
    try:
        logger.info(f"🩺 Doctor registration request received for: {request.email}")
        
        existing_doctor = get_doctor_by_email(request.email)
        if existing_doctor:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        doctor_id = f"DOC-{uuid.uuid4().hex[:8].upper()}"
        hashed_pw = hash_password(request.password)
        
        doctor_data = {
            "doctor_id": doctor_id,
            "email": request.email,
            "password_hash": hashed_pw,
            "name": request.name,
            "specialization": request.specialization,
            "location": request.location,
            "city": request.city,
            "state": request.state,
            "experience_years": request.experience_years,
            "qualification": request.qualification,
            "consultation_fee": request.consultation_fee,
            "available": True,
            "phone": request.phone,
            "verified": False
        }
        
        success = create_doctor(doctor_data)
        if not success:
            raise HTTPException(status_code=500, detail="Failed to register doctor")
        
        if request.availability:
            availability_data = []
            working_days = request.availability.get('working_days', [])
            
            for day in working_days:
                availability_data.append({
                    "day_of_week": day,
                    "start_time": request.availability.get('start_time', '09:00'),
                    "end_time": request.availability.get('end_time', '18:00'),
                    "break_start": request.availability.get('break_start', ''),
                    "break_end": request.availability.get('break_end', ''),
                    "slot_duration_minutes": int(request.availability.get('slot_duration', 30))
                })
            
            if availability_data:
                create_doctor_availability(doctor_id, availability_data)
        
        token = str(uuid.uuid4())
        tokens[token] = {"email": request.email, "role": "doctor", "doctor_id": doctor_id}
        
        return JSONResponse(content={
            "status": "success",
            "message": "Doctor registered successfully",
            "token": token,
            "doctor_id": doctor_id,
            "role": "doctor"
        })
        
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"❌ Doctor registration failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/doctor/login")
async def login_doctor(request: DoctorLoginRequest):
    """Doctor login"""
    try:
        doctor = get_doctor_by_email(request.email)
        if not doctor or doctor["password_hash"] != hash_password(request.password):
            raise HTTPException(status_code=400, detail="Invalid email or password")
        
        token = str(uuid.uuid4())
        tokens[token] = {
            "email": request.email,
            "role": "doctor",
            "doctor_id": doctor["doctor_id"]
        }
        
        return JSONResponse(content={
            "status": "success",
            "token": token,
            "doctor_id": doctor["doctor_id"],
            "doctor_name": doctor["name"],
            "role": "doctor"
        })
        
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Doctor login failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/doctors/match")
async def get_matched_doctors(
    tumor_type: str,
    location: str,
    age: int,
    gender: str
):
    """Get matched doctors based on patient criteria"""
    try:
        matched = match_doctors(tumor_type, location, age, gender, limit=5)
        
        for doctor in matched:
            doctor.pop("password_hash", None)
            doctor.pop("email", None)
        
        return JSONResponse(content={
            "status": "success",
            "matched_doctors": matched,
            "count": len(matched)
        })
        
    except Exception as e:
        logger.error(f"Doctor matching failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/consultation/request")
async def request_consultation(request: ConsultationRequest):
    """Patient requests consultation with a doctor"""
    try:
        doctor = get_doctor_by_id(request.doctor_id)
        if not doctor:
            raise HTTPException(status_code=404, detail="Doctor not found")
        
        consultation_data = {
            "patient_name": request.patient_name,
            "patient_email": request.patient_email,
            "patient_age": request.patient_age,
            "patient_gender": request.patient_gender,
            "patient_phone": request.patient_phone,
            "doctor_id": request.doctor_id,
            "tumor_type": request.tumor_type,
            "confidence": request.confidence,
            "report_id": request.report_id,
            "session_id": request.session_id
        }
        
        consultation_id = create_consultation(consultation_data)
        if not consultation_id:
            raise HTTPException(status_code=500, detail="Failed to create consultation")
        
        return JSONResponse(content={
            "status": "success",
            "consultation_id": consultation_id,
            "doctor_name": doctor["name"],
            "doctor_specialization": doctor["specialization"],
            "free_for_72_hours": True
        })
        
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Consultation request failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/consultation/{consultation_id}")
async def get_consultation_details(consultation_id: str):
    """Get consultation details by ID"""
    try:
        consultation = get_consultation(consultation_id)
        if not consultation:
            raise HTTPException(status_code=404, detail="Consultation not found")
        
        # Get doctor details
        doctor = get_doctor_by_id(consultation["doctor_id"])
        if doctor:
            doctor.pop("password_hash", None)
            doctor.pop("email", None)
        
        # NEW: Get clinical insights if session exists
        clinical_data = None
        if consultation.get("session_id"):
            session_predictions = {}  # You'll need to fetch from storage
            clinical_data = session_predictions.get(consultation["session_id"])
        
        return JSONResponse(content={
            "status": "success",
            "consultation": consultation,
            "doctor": doctor,
            "clinical_insights": clinical_data  # ADD THIS
        })
        
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Get consultation details failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/messages/{consultation_id}")
async def get_consultation_messages(consultation_id: str, user_type: str):
    """Get all messages for a consultation"""
    try:
        messages = get_messages(consultation_id)
        mark_messages_read(consultation_id, user_type)
        
        return JSONResponse(content={
            "status": "success",
            "messages": messages,
            "count": len(messages)
        })
        
    except Exception as e:
        logger.error(f"Get messages failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/message/send")
async def send_message(request: MessageRequest):
    """Send a message in a consultation"""
    try:
        logger.info(f"💬 Message send request: {request.dict()}")
        
        # Verify consultation exists
        consultation = get_consultation(request.consultation_id)
        if not consultation:
            raise HTTPException(status_code=404, detail="Consultation not found")
        
        # Check if consultation is free or paid
        is_free = is_consultation_free(request.consultation_id)
        is_paid = consultation.get("is_paid") == "True"
        
        logger.info(f"Consultation status - Free: {is_free}, Paid: {is_paid}")
        
        if not is_free and not is_paid:
            raise HTTPException(
                status_code=403, 
                detail="Free consultation period expired. Payment required to continue."
            )
        
        # Create message
        message_id = create_message(
            request.consultation_id,
            request.sender_type,
            request.sender_id,
            request.message
        )
        
        if not message_id:
            raise HTTPException(status_code=500, detail="Failed to send message")
        
        logger.info(f"✅ Message sent: {message_id}")
        
        return JSONResponse(content={
            "status": "success",
            "message_id": message_id
        })
        
    except HTTPException as he:
        logger.error(f"❌ Message send failed (HTTP): {he.status_code} - {he.detail}")
        raise he
    except Exception as e:
        logger.error(f"❌ Message send failed: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to send message: {str(e)}")

@app.get("/doctor/{doctor_id}/availability")
async def get_doctor_available_slots(doctor_id: str, date: str):
    """Get available time slots for a doctor on a specific date"""
    try:
        # SANITIZE: Remove any quotes from date parameter
        date = date.strip().strip('"').strip("'")
        
        doctor = get_doctor_by_id(doctor_id)
        if not doctor:
            raise HTTPException(status_code=404, detail="Doctor not found")
        
        # Get doctor's availability schedule
        availability = get_doctor_availability(doctor_id)
        if not availability:
            return JSONResponse(content={
                "status": "success",
                "available_slots": [],
                "slot_duration": 30,  # Add this
                "message": "Doctor has not set availability"
            })
        
        # Get day of week from date (0=Monday, 6=Sunday)
        from datetime import datetime
        target_date = datetime.strptime(date, "%Y-%m-%d")
        day_of_week_num = str(target_date.weekday())
        day_name = target_date.strftime("%A")
        
        # Find availability for this day
        day_availability = next(
            (a for a in availability if str(a["day_of_week"]) == day_of_week_num),
            None
        )
        
        if not day_availability:
            return JSONResponse(content={
                "status": "success",
                "available_slots": [],
                "slot_duration": 30,  # Add this
                "message": f"Doctor not available on {day_name}s"
            })
        
        # Generate time slots
        from datetime import timedelta
        start_time = datetime.strptime(day_availability["start_time"], "%H:%M")
        end_time = datetime.strptime(day_availability["end_time"], "%H:%M")
        slot_duration = int(day_availability.get("slot_duration_minutes", 30))
        
        # Handle break times
        break_start = None
        break_end = None
        if day_availability.get("break_start") and day_availability.get("break_end"):
            try:
                break_start = datetime.strptime(day_availability["break_start"], "%H:%M")
                break_end = datetime.strptime(day_availability["break_end"], "%H:%M")
            except:
                pass
        
        # Generate slots
        slots = []
        current_time = start_time
        
        while current_time < end_time:
            slot_time = current_time.strftime("%H:%M")
            
            # Skip if in break time
            if break_start and break_end:
                if break_start <= current_time < break_end:
                    current_time += timedelta(minutes=slot_duration)
                    continue
            
            slots.append({
                "time": slot_time,
                "available": True,
                "reason": None  # Add this field
            })
            
            current_time += timedelta(minutes=slot_duration)
        
        # Get booked slots for this date
        booked_slots = get_booked_slots(doctor_id, date)
        booked_times = [slot["appointment_time"] for slot in booked_slots]
        
        # Mark booked slots as unavailable
        for slot in slots:
            if slot["time"] in booked_times:
                slot["available"] = False
                slot["reason"] = "Booked"  # Add reason
        
        return JSONResponse(content={
            "status": "success",
            "available_slots": slots,
            "slot_duration": slot_duration,  # Add this
            "date": date,
            "day_of_week": day_name
        })
        
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Get availability slots failed: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/appointment/book")
async def book_appointment(request: AppointmentRequest):
    """Book an appointment with a doctor"""
    try:
        logger.info(f"📅 Booking appointment request: {request.dict()}")
        
        # Verify consultation exists
        consultation = get_consultation(request.consultation_id)
        if not consultation:
            raise HTTPException(status_code=404, detail="Consultation not found")
        
        # Verify doctor exists
        doctor = get_doctor_by_id(request.doctor_id)
        if not doctor:
            raise HTTPException(status_code=404, detail="Doctor not found")
        
        # Check if slot is still available
        booked_slots = get_booked_slots(request.doctor_id, request.appointment_date)
        if any(slot["appointment_time"] == request.appointment_time for slot in booked_slots):
            raise HTTPException(status_code=409, detail="This time slot is no longer available")
        
        # Create appointment
        appointment_id = create_appointment(
            request.consultation_id,
            request.doctor_id,
            request.patient_email,
            request.patient_name,
            request.appointment_date,
            request.appointment_time,
            request.duration_minutes,
            request.notes or ""
        )
        
        if not appointment_id:
            raise HTTPException(status_code=500, detail="Failed to create appointment")
        
        logger.info(f"✅ Appointment created: {appointment_id}")
        
        return JSONResponse(content={
            "status": "success",
            "appointment_id": appointment_id,
            "message": "Appointment booked successfully",
            "doctor_name": doctor.get("name", "Doctor"),
            "location": doctor.get("location", "TBD"),
            "appointment_details": {
                "date": request.appointment_date,
                "time": request.appointment_time,
                "duration": request.duration_minutes
            }
        })
        
    except HTTPException as he:
        logger.error(f"❌ Booking failed (HTTP): {he.status_code} - {he.detail}")
        raise he
    except Exception as e:
        logger.error(f"❌ Booking failed: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Booking failed: {str(e)}")

@app.get("/appointments/patient/{patient_email}")
async def get_patient_appointments_endpoint(patient_email: str):
    """Get all appointments for a patient"""
    try:
        appointments = get_appointments_by_patient(patient_email)
        
        # Enrich with doctor details
        for appointment in appointments:
            doctor = get_doctor_by_id(appointment["doctor_id"])
            if doctor:
                appointment["doctor_name"] = doctor["name"]
                appointment["doctor_specialization"] = doctor["specialization"]
        
        return JSONResponse(content={
            "status": "success",
            "appointments": appointments,
            "count": len(appointments)
        })
        
    except Exception as e:
        logger.error(f"Get patient appointments failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.put("/appointment/{appointment_id}/status")
async def update_appointment_status_endpoint(appointment_id: str, status: str):
    """Update appointment status (confirm, cancel, complete)"""
    try:
        valid_statuses = ["pending", "confirmed", "cancelled", "completed"]
        if status not in valid_statuses:
            raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
        
        success = update_appointment_status(appointment_id, status)
        if not success:
            raise HTTPException(status_code=404, detail="Appointment not found")
        
        return JSONResponse(content={
            "status": "success",
            "message": f"Appointment {status} successfully"
        })
        
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Update appointment status failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/doctor/consultations/{doctor_id}")
async def get_doctor_consultations(doctor_id: str):
    """Get all consultations for a doctor"""
    try:
        consultations = get_consultations_by_doctor(doctor_id)
        
        return JSONResponse(content={
            "status": "success",
            "consultations": consultations,
            "count": len(consultations)
        })
        
    except Exception as e:
        logger.error(f"Get doctor consultations failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/doctor/{doctor_id}/appointments")
async def get_doctor_appointments_endpoint(doctor_id: str):
    """Get all appointments for a doctor"""
    try:
        appointments = get_appointments_by_doctor(doctor_id)
        
        return JSONResponse(content={
            "status": "success",
            "appointments": appointments,
            "count": len(appointments)
        })
        
    except Exception as e:
        logger.error(f"Get doctor appointments failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


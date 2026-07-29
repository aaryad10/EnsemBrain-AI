"""
Database management for EnsemBrain
Handles doctors, patients, consultations, messages, and appointments
"""

import csv
from pathlib import Path
from typing import List, Dict, Optional
from datetime import datetime, timedelta
import json
import uuid

# Database file paths
DOCTORS_CSV = Path("doctors.csv")
CONSULTATIONS_CSV = Path("consultations.csv")
MESSAGES_CSV = Path("messages.csv")
APPOINTMENTS_CSV = Path("appointments.csv")
DOCTOR_AVAILABILITY_CSV = Path("doctor_availability.csv")

# Initialize CSV files if they don't exist
def initialize_databases():
    """Initialize all CSV databases"""
    
    # Doctors database
    if not DOCTORS_CSV.exists():
        with DOCTORS_CSV.open("w", newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow([
                "doctor_id", "email", "password_hash", "name", "specialization",
                "location", "city", "state", "experience_years", "qualification",
                "consultation_fee", "available", "phone", "registration_date", "verified"
            ])
    
    # Consultations database
    if not CONSULTATIONS_CSV.exists():
        with CONSULTATIONS_CSV.open("w", newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow([
                "consultation_id", "patient_name", "patient_email", "patient_age",
                "patient_gender", "patient_phone", "doctor_id", "tumor_type",
                "confidence", "report_id", "status", "created_at", "free_until",
                "is_paid", "session_id"
            ])
    
    # Messages database
    if not MESSAGES_CSV.exists():
        with MESSAGES_CSV.open("w", newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow([
                "message_id", "consultation_id", "sender_type", "sender_id",
                "message", "timestamp", "read"
            ])
    
    # Appointments database (NEW)
    if not APPOINTMENTS_CSV.exists():
        with APPOINTMENTS_CSV.open("w", newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow([
                "appointment_id", "consultation_id", "doctor_id", "patient_email",
                "patient_name", "appointment_date", "appointment_time", "duration_minutes",
                "status", "created_at", "notes"
            ])
    
    # Doctor Availability database (NEW)
    if not DOCTOR_AVAILABILITY_CSV.exists():
        with DOCTOR_AVAILABILITY_CSV.open("w", newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow([
                "doctor_id", "day_of_week", "start_time", "end_time",
                "break_start", "break_end", "slot_duration_minutes"
            ])

# Doctor CRUD operations (existing - no changes)
def create_doctor(doctor_data: Dict) -> bool:
    """Add new doctor to database"""
    try:
        with DOCTORS_CSV.open("a", newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow([
                doctor_data.get("doctor_id"),
                doctor_data.get("email"),
                doctor_data.get("password_hash"),
                doctor_data.get("name"),
                doctor_data.get("specialization"),
                doctor_data.get("location"),
                doctor_data.get("city"),
                doctor_data.get("state"),
                doctor_data.get("experience_years", 0),
                doctor_data.get("qualification", ""),
                doctor_data.get("consultation_fee", 0),
                doctor_data.get("available", True),
                doctor_data.get("phone", ""),
                datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                doctor_data.get("verified", False)
            ])
        return True
    except Exception as e:
        print(f"Error creating doctor: {e}")
        return False

def get_doctor_by_email(email: str) -> Optional[Dict]:
    """Get doctor by email"""
    try:
        with DOCTORS_CSV.open("r", newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row["email"] == email:
                    return row
        return None
    except Exception as e:
        print(f"Error getting doctor: {e}")
        return None

def get_doctor_by_id(doctor_id: str) -> Optional[Dict]:
    """Get doctor by ID"""
    try:
        with DOCTORS_CSV.open("r", newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row["doctor_id"] == doctor_id:
                    return row
        return None
    except Exception as e:
        print(f"Error getting doctor: {e}")
        return None

def get_all_doctors() -> List[Dict]:
    """Get all doctors"""
    try:
        with DOCTORS_CSV.open("r", newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            return list(reader)
    except Exception as e:
        print(f"Error getting doctors: {e}")
        return []

def match_doctors(tumor_type: str, patient_location: str, patient_age: int, patient_gender: str, limit: int = 5) -> List[Dict]:
    """Match doctors based on tumor type, location, and patient demographics"""
    doctors = get_all_doctors()
    
    specialization_map = {
        "glioma": ["neurologist", "neurosurgeon", "neuro-oncologist"],
        "meningioma": ["neurosurgeon", "neurologist"],
        "pituitary": ["endocrinologist", "neurosurgeon", "neurologist"],
        "pituitary_tumor": ["endocrinologist", "neurosurgeon", "neurologist"],
        "no_tumor": ["neurologist", "general physician"]
    }
    
    required_specializations = specialization_map.get(tumor_type, ["neurologist"])
    
    matched = []
    for doctor in doctors:
        if not doctor.get("available") == "True":
            continue
        
        score = 0
        
        if doctor.get("specialization", "").lower() in [s.lower() for s in required_specializations]:
            score += 100
        
        if patient_location.lower() in doctor.get("location", "").lower():
            score += 50
        
        if patient_age < 18:
            if "pediatric" in doctor.get("specialization", "").lower():
                score += 30
        
        try:
            exp_years = int(doctor.get("experience_years", 0))
            score += min(exp_years, 20)
        except:
            pass
        
        if score > 0:
            doctor["match_score"] = score
            matched.append(doctor)
    
    matched.sort(key=lambda x: x.get("match_score", 0), reverse=True)
    return matched[:limit]

# Consultation CRUD operations (existing - no changes)
def create_consultation(consultation_data: Dict) -> str:
    """Create new consultation"""
    try:
        consultation_id = f"CONS-{datetime.now().strftime('%Y%m%d%H%M%S')}"
        free_until = (datetime.now() + timedelta(hours=72)).strftime("%Y-%m-%d %H:%M:%S")
        
        with CONSULTATIONS_CSV.open("a", newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow([
                consultation_id,
                consultation_data.get("patient_name"),
                consultation_data.get("patient_email"),
                consultation_data.get("patient_age"),
                consultation_data.get("patient_gender"),
                consultation_data.get("patient_phone"),
                consultation_data.get("doctor_id"),
                consultation_data.get("tumor_type"),
                consultation_data.get("confidence"),
                consultation_data.get("report_id", ""),
                "active",
                datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                free_until,
                False,
                consultation_data.get("session_id", "")
            ])
        return consultation_id
    except Exception as e:
        print(f"Error creating consultation: {e}")
        return ""

def get_consultation(consultation_id: str) -> Optional[Dict]:
    """Get consultation by ID"""
    try:
        with CONSULTATIONS_CSV.open("r", newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row["consultation_id"] == consultation_id:
                    return row
        return None
    except Exception as e:
        print(f"Error getting consultation: {e}")
        return None

def get_consultations_by_doctor(doctor_id: str) -> List[Dict]:
    """Get all consultations for a doctor"""
    try:
        with CONSULTATIONS_CSV.open("r", newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            return [row for row in reader if row["doctor_id"] == doctor_id]
    except Exception as e:
        print(f"Error getting consultations: {e}")
        return []

def get_consultations_by_patient(patient_email: str) -> List[Dict]:
    """Get all consultations for a patient"""
    try:
        with CONSULTATIONS_CSV.open("r", newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            return [row for row in reader if row["patient_email"] == patient_email]
    except Exception as e:
        print(f"Error getting consultations: {e}")
        return []

def is_consultation_free(consultation_id: str) -> bool:
    """Check if consultation is still in free period"""
    consultation = get_consultation(consultation_id)
    if not consultation:
        return False
    
    try:
        free_until = datetime.strptime(consultation["free_until"], "%Y-%m-%d %H:%M:%S")
        return datetime.now() < free_until
    except:
        return False

# Message CRUD operations (existing - no changes)
def create_message(consultation_id: str, sender_type: str, sender_id: str, message: str) -> Optional[str]:
    """Create new message"""
    try:
        message_id = f"MSG-{uuid.uuid4().hex[:8].upper()}"
        
        message_data = {
            "message_id": message_id,
            "consultation_id": consultation_id,
            "sender_type": sender_type,
            "sender_id": sender_id,
            "message": message,
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "read": "False"
        }
        
        fieldnames = ["message_id", "consultation_id", "sender_type", "sender_id", "message", "timestamp", "read"]
        
        with MESSAGES_CSV.open("a", newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            # Write header only if file is empty
            if MESSAGES_CSV.stat().st_size == 0:
                writer.writeheader()
            writer.writerow(message_data)
        
        return message_id
    except Exception as e:
        print(f"Error creating message: {e}")
        import traceback
        traceback.print_exc()
        return None

def get_messages(consultation_id: str) -> List[Dict]:
    """Get all messages for a consultation"""
    try:
        if not MESSAGES_CSV.exists():
            return []
            
        with MESSAGES_CSV.open("r", newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            messages = []
            for row in reader:
                if "consultation_id" not in row:
                    continue
                if row["consultation_id"] == consultation_id:
                    messages.append(row)
            return messages
    except Exception as e:
        print(f"Error getting messages: {e}")
        return []

def mark_messages_read(consultation_id: str, sender_type: str):
    """Mark messages as read for a specific user"""
    try:
        messages = []
        with MESSAGES_CSV.open("r", newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            messages = list(reader)
        
        for msg in messages:
            if msg["consultation_id"] == consultation_id and msg["sender_type"] != sender_type:
                msg["read"] = "True"
        
        with MESSAGES_CSV.open("w", newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=messages[0].keys() if messages else [])
            writer.writeheader()
            writer.writerows(messages)
        
        return True
    except Exception as e:
        print(f"Error marking messages read: {e}")
        return False

# ========== NEW: APPOINTMENT FUNCTIONS ==========

def create_doctor_availability(doctor_id: str, availability_data: List[Dict]) -> bool:
    """
    Create doctor availability schedule
    availability_data: List of dicts with day_of_week, start_time, end_time, break_start, break_end, slot_duration
    """
    try:
        with DOCTOR_AVAILABILITY_CSV.open("a", newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            for slot in availability_data:
                writer.writerow([
                    doctor_id,
                    slot.get("day_of_week"),  # 0-6 (Monday-Sunday)
                    slot.get("start_time"),    # e.g., "10:00"
                    slot.get("end_time"),      # e.g., "18:00"
                    slot.get("break_start", ""),  # e.g., "13:30"
                    slot.get("break_end", ""),    # e.g., "15:30"
                    slot.get("slot_duration_minutes", 30)
                ])
        return True
    except Exception as e:
        print(f"Error creating availability: {e}")
        return False

def get_doctor_availability(doctor_id: str) -> List[Dict]:
    """Get doctor's availability schedule"""
    try:
        availability = []
        with DOCTOR_AVAILABILITY_CSV.open("r", newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row["doctor_id"] == doctor_id:
                    availability.append(row)
        return availability
    except Exception as e:
        print(f"Error getting availability: {e}")
        return []

def create_appointment(
    consultation_id: str,
    doctor_id: str,
    patient_email: str,
    patient_name: str,
    appointment_date: str,
    appointment_time: str,
    duration_minutes: int,
    notes: str = ""
):
    """Create a new appointment"""
    appointment_id = f"APT-{uuid.uuid4().hex[:8].upper()}"
    
    appointment_data = {
        "appointment_id": appointment_id,
        "consultation_id": consultation_id,
        "doctor_id": doctor_id,
        "patient_email": patient_email,
        "patient_name": patient_name,
        "appointment_date": appointment_date,
        "appointment_time": appointment_time,
        "duration_minutes": str(duration_minutes),
        "notes": notes,
        "status": "pending",
        "created_at": datetime.now().isoformat()
    }
    
    fieldnames = [
        "appointment_id", "consultation_id", "doctor_id", "patient_email",
        "patient_name", "appointment_date", "appointment_time",
        "duration_minutes", "notes", "status", "created_at"
    ]
    
    try:
        with APPOINTMENTS_CSV.open("a", newline='') as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            if APPOINTMENTS_CSV.stat().st_size == 0:
                writer.writeheader()
            writer.writerow(appointment_data)
        return appointment_id
    except Exception as e:
        print(f"Error creating appointment: {e}")
        return None

def get_appointments_by_doctor(doctor_id: str, date: Optional[str] = None) -> List[Dict]:
    """Get appointments for a doctor (optionally filtered by date)"""
    try:
        appointments = []
        with APPOINTMENTS_CSV.open("r", newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row["doctor_id"] == doctor_id:
                    if date is None or row["appointment_date"] == date:
                        appointments.append(row)
        return appointments
    except Exception as e:
        print(f"Error getting appointments: {e}")
        return []

def get_appointments_by_patient(patient_email: str) -> List[Dict]:
    """Get all appointments for a patient"""
    try:
        appointments = []
        with APPOINTMENTS_CSV.open("r", newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row["patient_email"] == patient_email:
                    appointments.append(row)
        return appointments
    except Exception as e:
        print(f"Error getting appointments: {e}")
        return []

def get_booked_slots(doctor_id: str, date: str) -> List[str]:
    """Get list of booked time slots for a doctor on a specific date"""
    appointments = get_appointments_by_doctor(doctor_id, date)
    booked_slots = []
    for apt in appointments:
        if apt["status"] == "scheduled":
            booked_slots.append(apt["appointment_time"])
    return booked_slots

def update_appointment_status(appointment_id: str, status: str) -> bool:
    """Update appointment status (scheduled, completed, cancelled)"""
    try:
        appointments = []
        with APPOINTMENTS_CSV.open("r", newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            appointments = list(reader)
        
        for apt in appointments:
            if apt["appointment_id"] == appointment_id:
                apt["status"] = status
        
        with APPOINTMENTS_CSV.open("w", newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=appointments[0].keys() if appointments else [])
            writer.writeheader()
            writer.writerows(appointments)
        
        return True
    except Exception as e:
        print(f"Error updating appointment: {e}")
        return False

# Initialize databases on import
initialize_databases()
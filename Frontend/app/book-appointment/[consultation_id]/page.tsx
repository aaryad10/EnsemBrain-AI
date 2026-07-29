// Create new file: app/book-appointment/[consultation_id]/page.tsx

"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import axios from "axios";
import { BrainCircuit, ArrowLeft, Calendar, Clock, CheckCircle, MapPin, User } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

interface TimeSlot {
  time: string;
  available: boolean;
  reason: string | null;
}

interface ConsultationDetails {
  consultation_id: string;
  patient_name: string;
  patient_email: string;
  doctor_id: string;
  tumor_type: string;
}

interface DoctorDetails {
  name: string;
  specialization: string;
  location: string;
  phone: string;
}

export default function BookAppointmentPage() {
  const params = useParams();
  const consultationId = params.consultation_id as string;
  const [consultation, setConsultation] = useState<ConsultationDetails | null>(null);
  const [doctor, setDoctor] = useState<DoctorDetails | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slotDuration, setSlotDuration] = useState(30);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    fetchConsultationDetails();
  }, [consultationId, router]);

  // Set default date to tomorrow
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];
    setSelectedDate(dateStr);
  }, []);

  // Fetch slots when date changes
  useEffect(() => {
    if (selectedDate && doctor) {
      fetchAvailableSlots();
    }
  }, [selectedDate, doctor]);

  const fetchConsultationDetails = async () => {
    try {
      const response = await axios.get(`https://ensembrain-ai.onrender.com/consultation/${consultationId}`);
      if (response.data.status === "success") {
        setConsultation(response.data.consultation);
        setDoctor(response.data.doctor);
      }
    } catch (error) {
      console.error("Error fetching consultation:", error);
      setError("Failed to load consultation details");
    }
  };

  const fetchAvailableSlots = async () => {
    if (!doctor || !selectedDate) return;

    setIsLoadingSlots(true);
    setError(null);

    try {
      const response = await axios.get(
        `https://ensembrain-ai.onrender.com/doctor/${consultation?.doctor_id}/availability`,
        { params: { date: selectedDate } }
      );

      if (response.data.status === "success") {
        setAvailableSlots(response.data.available_slots);
        setSlotDuration(response.data.slot_duration);
      }
    } catch (error: any) {
      console.error("Error fetching slots:", error);
      setError(error.response?.data?.detail || "Failed to load time slots");
    } finally {
      setIsLoadingSlots(false);
    }
  };

  const handleBookAppointment = async () => {
    if (!selectedSlot || !consultation) return;

    setIsBooking(true);
    setError(null);

    try {
      const response = await axios.post("https://ensembrain-ai.onrender.com/appointment/book", {
        consultation_id: consultationId,
        doctor_id: consultation.doctor_id,
        patient_email: consultation.patient_email,
        patient_name: consultation.patient_name,
        appointment_date: selectedDate,
        appointment_time: selectedSlot,
        duration_minutes: slotDuration,
        notes: `Consultation for ${consultation.tumor_type.replace("_", " ")}`
      });

      if (response.data.status === "success") {
        alert(
          `✅ Appointment Booked!\n\n` +
          `Doctor: Dr. ${response.data.doctor_name}\n` +
          `Date: ${selectedDate}\n` +
          `Time: ${selectedSlot}\n` +
          `Location: ${response.data.location}\n\n` +
          `Appointment ID: ${response.data.appointment_id}`
        );
        router.push(`/patient-chat/${consultationId}`);
      }
    } catch (error: any) {
      console.error("Booking error:", error);
      if (error.response?.status === 409) {
        setError("This slot was just booked. Please select another time.");
        fetchAvailableSlots(); // Refresh slots
      } else {
        setError(error.response?.data?.detail || "Failed to book appointment");
      }
    } finally {
      setIsBooking(false);
    }
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30); // 30 days in advance
    return maxDate.toISOString().split('T')[0];
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 font-poppins">
      {/* Header */}
      <header className="glass-header fixed top-0 inset-x-0 z-50">
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-800 dark:text-white" />
            </button>
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl brand-gradient-bg flex items-center justify-center">
                <BrainCircuit className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold brand-gradient-text">EnsemBrain</span>
            </Link>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="pt-24 px-4 pb-12">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-extrabold brand-gradient-text mb-2">
              Schedule Appointment
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Book an in-person consultation with your doctor
            </p>
          </motion.div>

          {/* Doctor Info Card */}
          {doctor && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6 dark:bg-gray-800/50 mb-8"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                  <User className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    Dr. {doctor.name}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">{doctor.specialization}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <MapPin size={18} />
                <span>{doctor.location}</span>
              </div>
            </motion.div>
          )}

          <div className="grid md:grid-cols-2 gap-8">
            {/* Date Selection */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6 dark:bg-gray-800/50"
            >
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                  Select Date
                </h3>
              </div>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedSlot(null);
                }}
                min={getMinDate()}
                max={getMaxDate()}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
              />

              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
                📅 You can book appointments up to 30 days in advance
              </p>
            </motion.div>

            {/* Time Slot Selection */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-6 dark:bg-gray-800/50"
            >
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                  Select Time Slot
                </h3>
              </div>

              {isLoadingSlots ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : availableSlots.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-600 dark:text-gray-400">
                    No slots available for this date
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 max-h-96 overflow-y-auto">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot.time}
                      onClick={() => slot.available && setSelectedSlot(slot.time)}
                      disabled={!slot.available}
                      className={`p-3 rounded-lg text-sm font-medium transition-all ${
                        selectedSlot === slot.time
                          ? "bg-blue-600 text-white"
                          : slot.available
                          ? "bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-300 border border-green-200 dark:border-green-800"
                          : "bg-gray-100 text-gray-400 dark:bg-gray-800 cursor-not-allowed"
                      }`}
                    >
                      {slot.time}
                      {!slot.available && slot.reason && (
                        <span className="block text-xs mt-1">({slot.reason})</span>
                      )}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-4 mt-4 text-xs">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded bg-green-500"></div>
                  <span className="text-gray-600 dark:text-gray-400">Available</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded bg-gray-400"></div>
                  <span className="text-gray-600 dark:text-gray-400">Booked</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded bg-blue-600"></div>
                  <span className="text-gray-600 dark:text-gray-400">Selected</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
            >
              <p className="text-red-600 dark:text-red-400">{error}</p>
            </motion.div>
          )}

          {/* Booking Summary */}
          {selectedSlot && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 glass-card p-6 dark:bg-gray-800/50"
            >
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Appointment Summary
              </h3>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Doctor:</span>
                  <span className="font-medium text-gray-800 dark:text-white">
                    Dr. {doctor?.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Date:</span>
                  <span className="font-medium text-gray-800 dark:text-white">
                    {new Date(selectedDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Time:</span>
                  <span className="font-medium text-gray-800 dark:text-white">
                    {selectedSlot} ({slotDuration} minutes)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Location:</span>
                  <span className="font-medium text-gray-800 dark:text-white">
                    {doctor?.location}
                  </span>
                </div>
              </div>

              <button
                onClick={handleBookAppointment}
                disabled={isBooking}
                className="w-full py-3 px-4 rounded-lg text-white brand-gradient-bg hover:opacity-95 disabled:opacity-50 transition-all font-medium"
              >
                {isBooking ? "Booking..." : "Confirm Appointment"}
              </button>

              <p className="text-xs text-gray-600 dark:text-gray-400 text-center mt-4">
                💡 You'll receive a confirmation message after booking
              </p>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
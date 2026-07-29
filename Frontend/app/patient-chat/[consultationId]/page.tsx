"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import axios from "axios";
import { BrainCircuit, ArrowLeft, Send, Clock, AlertCircle, Stethoscope, FileText, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";


interface Message {
  message_id: string;
  consultation_id: string;
  sender_type: string;
  sender_id: string;
  message: string;
  timestamp: string;
  read: string;
}

interface ConsultationDetails {
  consultation_id: string;
  patient_name: string;
  tumor_type: string;
  confidence: string;
  report_id: string;
  free_until: string;
  is_paid: string;
  status: string;
}

interface DoctorDetails {
  name: string;
  specialization: string;
  qualification: string;
  experience_years: string;
}

export default function PatientChatPage() {
  const params = useParams();
  const consultationId = params.consultationId as string;
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [consultation, setConsultation] = useState<ConsultationDetails | null>(null);
  const [doctor, setDoctor] = useState<DoctorDetails | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const userDetails = localStorage.getItem("userDetails");

    if (!token) {
      router.push("/login");
      return;
    }

    if (userDetails) {
      const details = JSON.parse(userDetails);
      setPatientEmail(details.email || "patient@example.com");
    }

    fetchConsultationDetails();
    fetchMessages();

    // Poll for new messages every 3 seconds
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [consultationId, router]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (consultation) {
      const updateTimer = () => {
        const now = new Date();
        const freeUntil = new Date(consultation.free_until);
        const diff = freeUntil.getTime() - now.getTime();

        if (diff <= 0) {
          setTimeRemaining("Free period expired");
        } else {
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((diff % (1000 * 60)) / 1000);
          setTimeRemaining(`${hours}h ${minutes}m ${seconds}s remaining`);
        }
      };

      updateTimer();
      const interval = setInterval(updateTimer, 1000); // Update every second
      return () => clearInterval(interval);
    }
  }, [consultation]);

  const fetchConsultationDetails = async () => {
    try {
      const response = await axios.get(`https://ensembrain-ai.onrender.com/consultation/${consultationId}`);
      if (response.data.status === "success") {
        setConsultation(response.data.consultation);
        setDoctor(response.data.doctor);
      }
    } catch (error) {
      console.error("Error fetching consultation:", error);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`https://ensembrain-ai.onrender.com/messages/${consultationId}`, {
        params: { user_type: "patient" }
      });
      if (response.data.status === "success") {
        setMessages(response.data.messages);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setIsSending(true);

    try {
      const response = await axios.post("https://ensembrain-ai.onrender.com/message/send", {
        consultation_id: consultationId,
        sender_type: "patient",
        sender_id: patientEmail,
        message: newMessage.trim()
      });

      if (response.data.status === "success") {
        setNewMessage("");
        fetchMessages();
      }
    } catch (error: any) {
      if (error.response?.status === 403) {
        alert("Free consultation period has expired. Please complete payment to continue.");
      } else {
        alert("Failed to send message. Please try again.");
      }
    } finally {
      setIsSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 font-poppins">
      {/* Header */}
      <header className="glass-header fixed top-0 inset-x-0 z-50">
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/analysis")}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-800 dark:text-white" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl brand-gradient-bg flex items-center justify-center">
                <Stethoscope className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800 dark:text-white">
                  Dr. {doctor?.name || "Doctor"}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {doctor?.specialization} • {doctor?.experience_years} years exp.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Existing Report Button */}
            {consultation?.report_id && (
              <button
                onClick={() => window.open(`https://ensembrain-ai.onrender.com/download-report/${consultation.report_id}`, '_blank')}
                className="px-4 py-2 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50 dark:border-gray-700 dark:text-blue-300 flex items-center gap-2"
              >
                <FileText size={18} />
                <span className="hidden md:inline">My Report</span>
              </button>
            )}

            {/* NEW: Schedule Appointment Button */}
            <button
              onClick={() => router.push(`/book-appointment/${consultationId}`)}
              className="px-4 py-2 rounded-lg text-white brand-gradient-bg hover:opacity-95 flex items-center gap-2"
            >
              <Calendar size={18} />
              <span className="hidden md:inline">Schedule Appointment</span>
            </button>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="pt-16 h-screen flex flex-col">
        {/* Timer Banner */}
        <div className={`px-4 py-3 ${
          timeRemaining.includes("expired") 
            ? "bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800" 
            : "bg-green-50 dark:bg-green-900/20 border-b border-green-200 dark:border-green-800"
        }`}>
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              {timeRemaining.includes("expired") ? (
                <>
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <span className="text-sm font-medium text-red-600 dark:text-red-400">
                    {timeRemaining} - Payment required to continue
                  </span>
                </>
              ) : (
                <>
                  <Clock className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-green-600 dark:text-green-400">
                    🎉 Free Consultation: {timeRemaining}
                  </span>
                </>
              )}
            </div>
            {consultation?.is_paid === "True" && (
              <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                ✓ Paid Consultation Active
              </span>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-4xl mx-auto space-y-4">
            {/* Welcome Message */}
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mx-auto mb-4">
                <Stethoscope className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
                Consultation with Dr. {doctor?.name}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {doctor?.qualification} • {doctor?.specialization}
              </p>
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg max-w-md mx-auto">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Your diagnosis: <span className="font-semibold capitalize">{consultation?.tumor_type.replace("_", " ")}</span>
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Confidence: {consultation ? (parseFloat(consultation.confidence) * 100).toFixed(1) : 0}%
                </p>
              </div>
            </div>

            {messages.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600 dark:text-gray-400">No messages yet</p>
                <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                  Start by introducing yourself and asking any questions
                </p>
              </div>
            ) : (
              messages.map((message) => (
                <motion.div
                  key={message.message_id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.sender_type === "patient" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[70%] ${
                    message.sender_type === "patient"
                      ? "bg-blue-600 text-white rounded-tl-2xl rounded-tr-2xl rounded-bl-2xl"
                      : "bg-white dark:bg-gray-800 text-gray-800 dark:text-white rounded-tl-2xl rounded-tr-2xl rounded-br-2xl shadow-md"
                  } p-4`}>
                    {message.sender_type === "doctor" && (
                      <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                        Dr. {doctor?.name}
                      </p>
                    )}
                    <p className="text-sm whitespace-pre-wrap">{message.message}</p>
                    <p className={`text-xs mt-2 ${
                      message.sender_type === "patient" 
                        ? "text-blue-100" 
                        : "text-gray-500 dark:text-gray-400"
                    }`}>
                      {formatTimestamp(message.timestamp)}
                    </p>
                  </div>
                </motion.div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Message Input */}
        <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-4">
          <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto">
            <div className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message to the doctor..."
                className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:text-white"
                disabled={isSending}
              />
              <button
                type="submit"
                disabled={isSending || !newMessage.trim()}
                className="px-6 py-3 rounded-lg text-white brand-gradient-bg hover:opacity-95 disabled:opacity-50 transition-all flex items-center gap-2"
              >
                <Send size={20} />
                <span className="hidden md:inline">Send</span>
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
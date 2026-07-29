// Create new file: app/my-consultations/page.tsx
// This shows all consultations for the logged-in patient

"use client";
import type React from "react";
import { Brain } from "lucide-react"
import { BrainCircuit } from "lucide-react"
import { useState, useEffect } from "react";
import { ChevronRight, Moon, Sun, LogOut, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { 
  ArrowLeft, 
  MessageSquare, 
  Clock, 
  User, 
  Calendar,
  AlertCircle,
  CheckCircle,
  Home,
  Upload
} from "lucide-react";
import { motion } from "framer-motion";

interface Consultation {
  consultation_id: string;
  patient_name: string;
  patient_email: string;
  doctor_id: string;
  doctor_name: string;
  doctor_specialization: string;
  tumor_type: string;
  confidence: string;
  report_id: string;
  status: string;
  created_at: string;
  free_until: string;
  is_paid: string;
}

export default function MyConsultationsPage() {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [patientEmail, setPatientEmail] = useState("");
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const userDetails = localStorage.getItem("userDetails");

    if (!token || role !== "patient") {
      router.push("/login");
      return;
    }

    if (userDetails) {
      const details = JSON.parse(userDetails);
      setPatientEmail(details.email);
      fetchConsultations(details.email);
    }
  }, [router]);

  const fetchConsultations = async (email: string) => {
    try {
      const response = await axios.get(`https://ensembrain-ai.onrender.com/patient/consultations/${email}`);
      if (response.data.status === "success") {
        setConsultations(response.data.consultations);
      }
    } catch (error) {
      console.error("Error fetching consultations:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateTimeRemaining = (freeUntil: string) => {
    const now = new Date();
    const endTime = new Date(freeUntil);
    const diff = endTime.getTime() - now.getTime();

    if (diff <= 0) return { text: "Expired", color: "text-red-600" };

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    return {
      text: `${hours}h ${minutes}m left`,
      color: hours < 12 ? "text-orange-600" : "text-green-600"
    };
  };

  const getTumorBadgeColor = (tumorType: string) => {
    const colors: Record<string, string> = {
      glioma: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300",
      meningioma: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300",
      pituitary: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300",
      pituitary_tumor: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300",
      no_tumor: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300"
    };
    return colors[tumorType] || "bg-gray-100 text-gray-800";
  };

  const handleOpenChat = (consultationId: string) => {
    router.push(`/patient-chat/${consultationId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 font-poppins">
      {/* Header */}
      <header className="glass-header fixed top-0 inset-x-0 z-50">
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/dashboard")}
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

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50 dark:border-gray-700 dark:text-blue-300 flex items-center gap-2"
            >
              <Home size={18} />
              <span className="hidden md:inline">Dashboard</span>
            </Link>
          </div>
        </nav>
      </header>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-20 h-full w-64 pt-20 bg-white dark:bg-gray-800 text-black-600 dark:text-black-300 transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <nav className="h-full p-4">
          <ul className="space-y-2">
            <li>
              <Link
                href="/dashboard"
                className="flex items-center p-3 rounded-lg brand-gradient-bg text-white hover:opacity-95 transition-all hover:scale-105 hover:shadow-glow"
              >
                <Home className="mr-3" size={20} />
                <span>Home</span>
              </Link>
            </li>
            <li>
              <Link
                href="/my-consultations"
                className="flex items-center p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-white transition-all hover:scale-105"
              >
                <MessageSquare className="mr-3" size={20} />
                <span>My Consultations</span>
              </Link>
            </li>
            <li>
              <Link
                href="/analysis"
                className="flex items-center p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-white transition-all hover:scale-105"
              >
                <Upload className="mr-3" size={20} />
                <span>Analysis</span>
              </Link>
            </li>
            <li>
              <Link
                href="/my-profile"
                className="flex items-center p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-white transition-all hover:scale-105"
              >
                <User className="mr-3" size={20} />
                <span>My Profile</span>
              </Link>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="pt-24 md:pl-64 px-4 pb-12">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-extrabold brand-gradient-text mb-2">
              My Consultations
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              View and manage your doctor consultations
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          >
            <div className="glass-card p-6 dark:bg-gray-800/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Consultations</p>
                  <p className="text-3xl font-bold brand-gradient-text mt-2">
                    {consultations.length}
                  </p>
                </div>
                <MessageSquare className="w-10 h-10 text-blue-600" />
              </div>
            </div>

            <div className="glass-card p-6 dark:bg-gray-800/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Active Chats</p>
                  <p className="text-3xl font-bold brand-gradient-text mt-2">
                    {consultations.filter(c => c.status === "active").length}
                  </p>
                </div>
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
            </div>

            <div className="glass-card p-6 dark:bg-gray-800/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Free Period Active</p>
                  <p className="text-3xl font-bold brand-gradient-text mt-2">
                    {consultations.filter(c => {
                      const now = new Date();
                      const freeUntil = new Date(c.free_until);
                      return now < freeUntil;
                    }).length}
                  </p>
                </div>
                <Clock className="w-10 h-10 text-purple-600" />
              </div>
            </div>
          </motion.div>

          {/* Consultations List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {isLoading ? (
              <div className="glass-card p-12 dark:bg-gray-800/50 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 dark:text-gray-400 mt-4">Loading consultations...</p>
              </div>
            ) : consultations.length === 0 ? (
              <div className="glass-card p-12 dark:bg-gray-800/50 text-center">
                <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400 text-lg">No consultations yet</p>
                <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                  Upload an MRI scan and request a consultation with a doctor
                </p>
                <Link
                  href="/dashboard"
                  className="mt-6 inline-block px-6 py-3 rounded-lg text-white brand-gradient-bg hover:opacity-95"
                >
                  Upload MRI Scan
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {consultations.map((consultation) => {
                  const timeInfo = calculateTimeRemaining(consultation.free_until);
                  const isExpired = timeInfo.text === "Expired";

                  return (
                    <motion.div
                      key={consultation.consultation_id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="glass-card p-6 dark:bg-gray-800/50 hover:shadow-xl transition-all"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        {/* Doctor Info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                              <User className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                                Dr. {consultation.doctor_name}
                              </h3>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {consultation.doctor_specialization}
                              </p>
                            </div>
                          </div>

                          {/* Diagnosis Info */}
                          <div className="flex flex-wrap items-center gap-3 mb-2">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getTumorBadgeColor(consultation.tumor_type)}`}>
                              {consultation.tumor_type.replace("_", " ").toUpperCase()}
                            </span>
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Confidence: {(parseFloat(consultation.confidence) * 100).toFixed(1)}%
                            </span>
                          </div>

                          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                            <div className="flex items-center gap-1">
                              <Calendar size={16} />
                              <span>{new Date(consultation.created_at).toLocaleDateString()}</span>
                            </div>
                            <div className={`flex items-center gap-1 ${timeInfo.color}`}>
                              {isExpired ? <AlertCircle size={16} /> : <Clock size={16} />}
                              <span>{timeInfo.text}</span>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => handleOpenChat(consultation.consultation_id)}
                            className="px-6 py-3 rounded-lg text-white brand-gradient-bg hover:opacity-95 flex items-center gap-2 justify-center"
                          >
                            <MessageSquare size={18} />
                            <span>Open Chat</span>
                          </button>

                          {consultation.is_paid === "True" && (
                            <span className="text-xs text-center text-green-600 dark:text-green-400 font-medium">
                              ✓ Paid Consultation
                            </span>
                          )}

                          {!isExpired && consultation.is_paid !== "True" && (
                            <span className="text-xs text-center text-blue-600 dark:text-blue-400 font-medium">
                              🎉 Free Period Active
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
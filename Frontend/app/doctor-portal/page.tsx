"use client";

import { useState, useEffect } from "react";
import { 
  BrainCircuit, Mail, Lock, User, Stethoscope, MapPin, Phone, 
  GraduationCap, Award, DollarSign, Calendar, Clock, LogOut, 
  Users, MessageSquare, FileText, CheckCircle, XCircle, Home
} from "lucide-react";

// ============= TYPES =============
interface Consultation {
  consultation_id: string;
  patient_name: string;
  patient_email: string;
  patient_age: string;
  patient_gender: string;
  patient_phone: string;
  doctor_id: string;
  tumor_type: string;
  confidence: string;
  report_id: string;
  status: string;
  created_at: string;
  free_until: string;
  is_paid: string;
  session_id: string;
}

interface Appointment {
  appointment_id: string;
  consultation_id: string;
  patient_name: string;
  patient_email: string;
  appointment_date: string;
  appointment_time: string;
  duration_minutes: string;
  status: string;
  notes: string;
  created_at: string;
}

type View = "login" | "register" | "dashboard" | "appointments";

// ============= MAIN COMPONENT =============
export default function DoctorPortal() {
  const [currentView, setCurrentView] = useState<View>("login");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [doctorId, setDoctorId] = useState("");
  const [doctorName, setDoctorName] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const storedDoctorId = localStorage.getItem("doctor_id");
    const storedDoctorName = localStorage.getItem("doctor_name");

    if (token && role === "doctor" && storedDoctorId && storedDoctorName) {
      setIsAuthenticated(true);
      setDoctorId(storedDoctorId);
      setDoctorName(storedDoctorName);
      setCurrentView("dashboard");
    }
  }, []);

  const handleLogin = (token: string, id: string, name: string) => {
    localStorage.setItem("token", token);
    localStorage.setItem("role", "doctor");
    localStorage.setItem("doctor_id", id);
    localStorage.setItem("doctor_name", name);
    setIsAuthenticated(true);
    setDoctorId(id);
    setDoctorName(name);
    setCurrentView("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("doctor_id");
    localStorage.removeItem("doctor_name");
    setIsAuthenticated(false);
    setDoctorId("");
    setDoctorName("");
    setCurrentView("login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 font-sans">
      {!isAuthenticated ? (
        currentView === "login" ? (
          <LoginView onLogin={handleLogin} onSwitchToRegister={() => setCurrentView("register")} />
        ) : (
          <RegisterView onRegister={handleLogin} onSwitchToLogin={() => setCurrentView("login")} />
        )
      ) : (
        <>
          <Header 
            doctorName={doctorName} 
            currentView={currentView} 
            onNavigate={setCurrentView}
            onLogout={handleLogout}
          />
          {currentView === "dashboard" && <DashboardView doctorId={doctorId} doctorName={doctorName} />}
          {currentView === "appointments" && <AppointmentsView doctorId={doctorId} />}
        </>
      )}
    </div>
  );
}

// ============= HEADER =============
function Header({ doctorName, currentView, onNavigate, onLogout }: {
  doctorName: string;
  currentView: View;
  onNavigate: (view: View) => void;
  onLogout: () => void;
}) {
  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-600 to-green-500 flex items-center justify-center">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent">EnsemBrain</span>
            <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">Doctor Portal</span>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => onNavigate("dashboard")}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${
                currentView === "dashboard"
                  ? "bg-gradient-to-r from-blue-600 to-green-500 text-white"
                  : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              }`}
            >
              <Home size={18} />
              <span>Dashboard</span>
            </button>
            <button
              onClick={() => onNavigate("appointments")}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${
                currentView === "appointments"
                  ? "bg-gradient-to-r from-blue-600 to-green-500 text-white"
                  : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              }`}
            >
              <Calendar size={18} />
              <span>Appointments</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden md:block">
            <p className="text-sm font-medium text-gray-800 dark:text-white">Dr. {doctorName}</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">Medical Professional</p>
          </div>
          <button
            onClick={onLogout}
            className="px-4 py-2 rounded-lg text-white bg-gradient-to-r from-blue-600 to-green-500 hover:opacity-95 flex items-center gap-2"
          >
            <LogOut size={18} />
            <span className="hidden md:inline">Logout</span>
          </button>
        </div>
      </nav>
    </header>
  );
}

// ============= LOGIN VIEW =============
function LoginView({ onLogin, onSwitchToRegister }: {
  onLogin: (token: string, id: string, name: string) => void;
  onSwitchToRegister: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("https://ensembrain-ai.onrender.com/doctor/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.status === "success") {
        onLogin(data.token, data.doctor_id, data.doctor_name);
      } else {
        setError(data.detail || "Login failed. Please try again.");
      }
    } catch (err: any) {
      setError("Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md animate-fadeIn">
        {/* Back to Home Link */}
        <div className="mb-6 text-center">
          <a href="/" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 inline-flex items-center gap-1">
            <span>←</span> Back to Home
          </a>
        </div>

        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-600 to-green-500 flex items-center justify-center">
              <BrainCircuit className="w-8 h-8 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent">EnsemBrain</span>
          </div>
          <div className="flex items-center justify-center gap-2 mt-4">
            <Stethoscope className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Doctor Login</h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Access your medical dashboard</p>
        </div>

        <div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                  placeholder="doctor@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                  placeholder="Enter your password"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-lg text-white bg-gradient-to-r from-blue-600 to-green-500 hover:opacity-95 disabled:opacity-50 transition-all font-medium"
            >
              {isLoading ? "Logging in..." : "Login to Dashboard"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Don't have an account?{" "}
              <button onClick={onSwitchToRegister} className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
                Register as Doctor
              </button>
            </p>
          </div>

          {/* Patient Link */}
          <div className="mt-4 text-center pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Are you a patient?{" "}
              <a href="/login" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
                Patient Login
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============= REGISTER VIEW =============
function RegisterView({ onRegister, onSwitchToLogin }: {
  onRegister: (token: string, id: string, name: string) => void;
  onSwitchToLogin: () => void;
}) {
  const [formData, setFormData] = useState({
    email: "", password: "", confirmPassword: "", name: "", specialization: "",
    location: "", city: "", state: "", experience_years: "", qualification: "",
    consultation_fee: "", phone: "",
  });

  const [availability, setAvailability] = useState({
    working_days: [] as number[],
    start_time: "09:00",
    end_time: "18:00",
    break_start: "13:00",
    break_end: "14:00",
    slot_duration: "30"
  });

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const specializations = [
    "Neurologist", "Neurosurgeon", "Neuro-Oncologist", "Endocrinologist",
    "Pediatric Neurologist", "General Physician", "Other"
  ];

  const daysOfWeek = [
    { label: "Mon", value: 0 }, { label: "Tue", value: 1 }, { label: "Wed", value: 2 },
    { label: "Thu", value: 3 }, { label: "Fri", value: 4 }, { label: "Sat", value: 5 },
    { label: "Sun", value: 6 }
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleDayToggle = (day: number) => {
    setAvailability(prev => ({
      ...prev,
      working_days: prev.working_days.includes(day)
        ? prev.working_days.filter(d => d !== day)
        : [...prev.working_days, day].sort()
    }));
  };

  const handleAvailabilityChange = (field: string, value: string) => {
    setAvailability(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (availability.working_days.length === 0) {
      setError("Please select at least one working day");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("https://ensembrain-ai.onrender.com/doctor/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          specialization: formData.specialization,
          location: formData.location,
          city: formData.city,
          state: formData.state,
          experience_years: parseInt(formData.experience_years),
          qualification: formData.qualification,
          consultation_fee: parseFloat(formData.consultation_fee),
          phone: formData.phone,
          availability: {
            working_days: availability.working_days,
            start_time: availability.start_time,
            end_time: availability.end_time,
            break_start: availability.break_start,
            break_end: availability.break_end,
            slot_duration: availability.slot_duration
          }
        }),
      });

      const data = await response.json();

      if (data.status === "success") {
        onRegister(data.token, data.doctor_id, formData.name);
      } else {
        setError(data.detail || "Registration failed. Please try again.");
      }
    } catch (err: any) {
      setError("Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl animate-fadeIn">
        {/* Back to Home Link */}
        <div className="mb-6 text-center">
          <a href="/" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 inline-flex items-center gap-1">
            <span>←</span> Back to Home
          </a>
        </div>

        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-600 to-green-500 flex items-center justify-center">
              <BrainCircuit className="w-8 h-8 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent">EnsemBrain</span>
          </div>
          <div className="flex items-center justify-center gap-2 mt-4">
            <Stethoscope className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Doctor Registration</h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Join our network of medical professionals</p>
        </div>

        <div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <User className="w-5 h-5" />
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                    placeholder="Dr. John Doe" required />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email Address *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input type="email" name="email" value={formData.email} onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                      placeholder="doctor@example.com" required />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Phone Number *</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                      placeholder="+91 9876543210" required />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Specialization *</label>
                  <select name="specialization" value={formData.specialization} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white" required>
                    <option value="">Select Specialization</option>
                    {specializations.map((spec) => <option key={spec} value={spec}>{spec}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Professional Details */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <GraduationCap className="w-5 h-5" />
                Professional Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Qualification *</label>
                  <input type="text" name="qualification" value={formData.qualification} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                    placeholder="MBBS, MD (Neurology)" required />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Experience (Years) *</label>
                  <div className="relative">
                    <Award className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input type="number" name="experience_years" value={formData.experience_years} onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                      placeholder="10" min="0" required />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Consultation Fee (₹) *</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input type="number" name="consultation_fee" value={formData.consultation_fee} onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                      placeholder="500" min="0" step="0.01" required />
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">(Free for first 72 hours, then charged)</p>
                </div>
              </div>
            </div>

            {/* Location */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Practice Location
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Address *</label>
                  <input type="text" name="location" value={formData.location} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                    placeholder="123 Medical Street" required />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">City *</label>
                  <input type="text" name="city" value={formData.city} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                    placeholder="Mumbai" required />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">State *</label>
                  <input type="text" name="state" value={formData.state} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                    placeholder="Maharashtra" required />
                </div>
              </div>
            </div>

            {/* Availability */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Availability Settings
              </h3>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Working Days *</label>
                <div className="flex flex-wrap gap-2">
                  {daysOfWeek.map((day) => (
                    <button key={day.value} type="button" onClick={() => handleDayToggle(day.value)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        availability.working_days.includes(day.value)
                          ? "bg-blue-600 text-white"
                          : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                      }`}>
                      {day.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Start Time *</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input type="time" value={availability.start_time}
                      onChange={(e) => handleAvailabilityChange("start_time", e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white" required />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">End Time *</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input type="time" value={availability.end_time}
                      onChange={(e) => handleAvailabilityChange("end_time", e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white" required />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Break Start</label>
                  <input type="time" value={availability.break_start}
                    onChange={(e) => handleAvailabilityChange("break_start", e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Break End</label>
                  <input type="time" value={availability.break_end}
                    onChange={(e) => handleAvailabilityChange("break_end", e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Slot Duration (minutes) *</label>
                  <select value={availability.slot_duration}
                    onChange={(e) => handleAvailabilityChange("slot_duration", e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white" required>
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="45">45 minutes</option>
                    <option value="60">60 minutes</option>
                  </select>
                </div>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                ℹ️ Patients will see available time slots based on these settings
              </p>
            </div>

            {/* Password */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <Lock className="w-5 h-5" />
                Security
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Password *</label>
                  <input type="password" name="password" value={formData.password} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                    placeholder="Min 6 characters" required />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Confirm Password *</label>
                  <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                    placeholder="Re-enter password" required />
                </div>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}

            <button type="submit" disabled={isLoading}
              className="w-full py-3 px-4 rounded-lg text-white bg-gradient-to-r from-blue-600 to-green-500 hover:opacity-95 disabled:opacity-50 transition-all font-medium">
              {isLoading ? "Registering..." : "Register as Doctor"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Already have an account?{" "}
              <button onClick={onSwitchToLogin} className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
                Login here
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============= DASHBOARD VIEW =============
function DashboardView({ doctorId, doctorName }: { doctorId: string; doctorName: string }) {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedConsultation, setSelectedConsultation] = useState<string | null>(null);

  useEffect(() => {
    fetchConsultations();
  }, []);

  const fetchConsultations = async () => {
    try {
      const response = await fetch(`https://ensembrain-ai.onrender.com/doctor/consultations/${doctorId}`);
      const data = await response.json();
      if (data.status === "success") {
        setConsultations(data.consultations);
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

    if (diff <= 0) return "Expired";

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    return `${hours}h ${minutes}m remaining`;
  };

  const getTumorTypeColor = (tumorType: string) => {
    const colors: Record<string, string> = {
      glioma: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300",
      meningioma: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300",
      pituitary: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300",
      no_tumor: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
    };
    return colors[tumorType] || "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
  };

  const handleOpenChat = (consultationId: string) => {
    window.location.href = `/doctor-chat/${consultationId}`;
  };

  return (
    <main className="pt-24 px-4 pb-12">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent mb-2">
            Welcome back, Dr. {doctorName}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your patient consultations and provide expert medical guidance
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Consultations</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent mt-2">{consultations.length}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-blue-600 to-green-500 flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Active Chats</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent mt-2">
                  {consultations.filter(c => c.status === "active").length}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Free Period Active</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent mt-2">
                  {consultations.filter(c => {
                    const now = new Date();
                    const freeUntil = new Date(c.free_until);
                    return now < freeUntil;
                  }).length}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Consultations List */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Patient Consultations</h2>

          {isLoading ? (
            <div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 dark:text-gray-400 mt-4">Loading consultations...</p>
            </div>
          ) : consultations.length === 0 ? (
            <div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">No consultations yet</p>
              <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                Patients will appear here when they request a consultation with you
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {consultations.map((consultation) => (
                <div
                  key={consultation.consultation_id}
                  className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-2xl transition-all cursor-pointer"
                  onClick={() => setSelectedConsultation(consultation.consultation_id)}
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    {/* Patient Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                          <User className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                            {consultation.patient_name}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {consultation.patient_age} years • {consultation.patient_gender}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                          <Phone size={16} />
                          <span>{consultation.patient_phone}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                          <Mail size={16} />
                          <span>{consultation.patient_email}</span>
                        </div>
                      </div>
                    </div>

                    {/* Diagnosis Info */}
                    <div className="flex-1">
                      <div className="mb-3">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getTumorTypeColor(
                            consultation.tumor_type
                          )}`}
                        >
                          {consultation.tumor_type.replace("_", " ").toUpperCase()}
                        </span>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                          Confidence: {(parseFloat(consultation.confidence) * 100).toFixed(1)}%
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <Clock size={16} className="text-gray-400" />
                        <span className="text-gray-600 dark:text-gray-400">
                          {calculateTimeRemaining(consultation.free_until)}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenChat(consultation.consultation_id);
                        }}
                        className="px-4 py-2 rounded-lg text-white bg-gradient-to-r from-blue-600 to-green-500 hover:opacity-95 flex items-center gap-2 justify-center"
                      >
                        <MessageSquare size={18} />
                        <span>Open Chat</span>
                      </button>

                      {consultation.report_id && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(`https://ensembrain-ai.onrender.com/download-report/${consultation.report_id}`, '_blank');
                          }}
                          className="px-4 py-2 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50 dark:border-gray-700 dark:text-blue-300 flex items-center gap-2 justify-center"
                        >
                          <FileText size={18} />
                          <span>View Report</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {selectedConsultation === consultation.consultation_id && (
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600 dark:text-gray-400">Consultation ID</p>
                          <p className="font-medium text-gray-800 dark:text-white">{consultation.consultation_id}</p>
                        </div>
                        <div>
                          <p className="text-gray-600 dark:text-gray-400">Status</p>
                          <p className="font-medium text-gray-800 dark:text-white capitalize">{consultation.status}</p>
                        </div>
                        <div>
                          <p className="text-gray-600 dark:text-gray-400">Created</p>
                          <p className="font-medium text-gray-800 dark:text-white">
                            {new Date(consultation.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600 dark:text-gray-400">Payment Status</p>
                          <p className="font-medium text-gray-800 dark:text-white">
                            {consultation.is_paid === "True" ? "Paid" : "Free Period"}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

// ============= APPOINTMENTS VIEW =============
function AppointmentsView({ doctorId }: { doctorId: string }) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      const filtered = appointments.filter(apt => apt.appointment_date === selectedDate);
      setFilteredAppointments(filtered);
    } else {
      setFilteredAppointments(appointments);
    }
  }, [selectedDate, appointments]);

  const fetchAppointments = async () => {
    try {
      const response = await fetch(`https://ensembrain-ai.onrender.com/doctor/${doctorId}/appointments`);
      const data = await response.json();
      if (data.status === "success") {
        setAppointments(data.appointments);
        setFilteredAppointments(data.appointments);
      }
    } catch (error) {
      console.error("Error fetching appointments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (appointmentId: string, newStatus: string) => {
    try {
      const response = await fetch(
        `https://ensembrain-ai.onrender.com/appointment/${appointmentId}/status?status=${newStatus}`,
        { method: "PUT" }
      );
      
      const data = await response.json();
      if (data.status === "success") {
        fetchAppointments();
        alert(`Appointment ${newStatus} successfully!`);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update appointment status");
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      scheduled: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300",
      completed: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
      cancelled: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
    };
    return styles[status] || styles.scheduled;
  };

  const groupByDate = () => {
    const grouped: Record<string, Appointment[]> = {};
    filteredAppointments.forEach(apt => {
      if (!grouped[apt.appointment_date]) {
        grouped[apt.appointment_date] = [];
      }
      grouped[apt.appointment_date].push(apt);
    });
    return grouped;
  };

  const upcomingCount = appointments.filter(apt => {
    const aptDate = new Date(apt.appointment_date);
    return aptDate >= new Date() && apt.status === "scheduled";
  }).length;

  const todayCount = appointments.filter(apt => {
    const today = new Date().toISOString().split('T')[0];
    return apt.appointment_date === today && apt.status === "scheduled";
  }).length;

  return (
    <main className="pt-24 px-4 pb-12">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent mb-2">
            My Appointments
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            View and manage your scheduled patient appointments
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Appointments</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent mt-2">
                  {appointments.length}
                </p>
              </div>
              <Calendar className="w-10 h-10 text-blue-600" />
            </div>
          </div>

          <div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Today's Appointments</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent mt-2">
                  {todayCount}
                </p>
              </div>
              <Clock className="w-10 h-10 text-green-600" />
            </div>
          </div>

          <div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Upcoming</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent mt-2">
                  {upcomingCount}
                </p>
              </div>
              <CheckCircle className="w-10 h-10 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Date Filter */}
        <div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
              Filter by Date
            </h3>
            <div className="flex gap-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
              />
              {selectedDate && (
                <button
                  onClick={() => setSelectedDate("")}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Appointments List */}
        {isLoading ? (
          <div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 dark:text-gray-400 mt-4">Loading appointments...</p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              {selectedDate ? "No appointments for this date" : "No appointments scheduled"}
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupByDate()).map(([date, dateAppointments]) => (
              <div key={date}>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
                  {new Date(date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </h3>

                <div className="space-y-4">
                  {dateAppointments
                    .sort((a, b) => a.appointment_time.localeCompare(b.appointment_time))
                    .map((appointment) => (
                      <div
                        key={appointment.appointment_id}
                        className="bg-white/70 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-2xl transition-all"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          {/* Appointment Details */}
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                                <User className="w-6 h-6 text-blue-600" />
                              </div>
                              <div>
                                <h4 className="text-lg font-semibold text-gray-800 dark:text-white">
                                  {appointment.patient_name}
                                </h4>
                                <div className="flex items-center gap-2">
                                  <Clock size={14} className="text-gray-400" />
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    {appointment.appointment_time} ({appointment.duration_minutes} min)
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm mb-3">
                              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                                <Mail size={16} />
                                <span>{appointment.patient_email}</span>
                              </div>
                            </div>

                            {appointment.notes && (
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                                📝 {appointment.notes}
                              </p>
                            )}
                          </div>

                          {/* Status & Actions */}
                          <div className="flex flex-col gap-2 items-end">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(appointment.status)}`}>
                              {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                            </span>

                            {appointment.status === "scheduled" && (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleStatusUpdate(appointment.appointment_id, "completed")}
                                  className="px-3 py-1 rounded-lg bg-green-600 text-white hover:bg-green-700 text-sm flex items-center gap-1"
                                >
                                  <CheckCircle size={14} />
                                  Complete
                                </button>
                                <button
                                  onClick={() => handleStatusUpdate(appointment.appointment_id, "cancelled")}
                                  className="px-3 py-1 rounded-lg bg-red-600 text-white hover:bg-red-700 text-sm flex items-center gap-1"
                                >
                                  <XCircle size={14} />
                                  Cancel
                                </button>
                              </div>
                            )}

                            <a
                              href={`/doctor-chat/${appointment.consultation_id}`}
                              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                            >
                              View Consultation →
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

<style>{`
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .animate-fadeIn {
    animation: fadeIn 0.5s ease-out;
  }
`}</style>
"use client"

import type React from "react"
import { useState, useRef, useEffect, useCallback } from "react"
import axios from "axios"
import { Home, Upload, MessageSquare, Menu, X, Brain, Moon, Sun, LogOut, User } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"

interface ApiResponse {
  status: string
  session_id?: string
  prediction: {
    predicted_class: string
    confidence: number
    heatmap: string
  }
  recommendations: string
}

export default function HomePage() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [name, setName] = useState("")
  const [age, setAge] = useState("")
  const [gender, setGender] = useState("")
  const [phone, setPhone] = useState("")
  const [location, setLocation] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [cardRotation, setCardRotation] = useState({ x: 0, y: 0 })
  const [theme, setTheme] = useState("light")
  const [userDetails, setUserDetails] = useState<any>(null)  // NEW: Load from storage
  const router = useRouter()
  const [showSymptomForm, setShowSymptomForm] = useState(false);
  const [symptoms, setSymptoms] = useState({
    headache: { present: false, severity: "mild" },
    vision_changes: { present: false, severity: "mild" },
    hormonal_issues: { present: false, severity: "mild" },
    seizures: { present: false, severity: "mild" },
    memory_loss: { present: false, severity: "mild" },
    personality_changes: { present: false, severity: "mild" },
    balance_issues: { present: false, severity: "mild" },
    hearing_loss: { present: false, severity: "mild" },
    speech_difficulty: { present: false, severity: "mild" },
    weakness: { present: false, severity: "mild" },
    nausea_vomiting: { present: false, severity: "mild" },
    fatigue: { present: false, severity: "mild" }
  });
  const symptomLabels = {
    headache: "Headaches or Head Pain",
    vision_changes: "Vision Changes (Blurred, Double Vision)",
    hormonal_issues: "Hormonal Issues (Menstrual, Fertility, Libido)",
    seizures: "Seizures or Convulsions",
    memory_loss: "Memory Loss or Confusion",
    personality_changes: "Personality or Mood Changes",
    balance_issues: "Balance or Coordination Problems",
    hearing_loss: "Hearing Loss or Tinnitus",
    speech_difficulty: "Speech Difficulties",
    weakness: "Weakness, Numbness, or Tingling",
    nausea_vomiting: "Nausea or Vomiting",
    fatigue: "Persistent Fatigue"
  };

  const section = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  }

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
    }
    const savedTheme = localStorage.getItem("theme") || "light"
    setTheme(savedTheme)
    document.documentElement.classList.toggle("dark", savedTheme === "dark")

    // NEW: Load userDetails from storage for display
    const storedDetails = localStorage.getItem("userDetails")
    if (storedDetails) {
      setUserDetails(JSON.parse(storedDetails))
      // Pre-fill form if needed (read-only display below handles it)
    }
  }, [router])

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light"
    setTheme(newTheme)
    localStorage.setItem("theme", newTheme)
    document.documentElement.classList.toggle("dark")
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    router.push("/login")
  }

  const handleSymptomToggle = (symptomKey: string) => {
    setSymptoms(prev => ({
      ...prev,
      [symptomKey]: {
        ...prev[symptomKey as keyof typeof prev],
        present: !prev[symptomKey as keyof typeof prev].present
      }
    }));
  };

  const handleSeverityChange = (symptomKey: string, severity: string) => {
    setSymptoms(prev => ({
      ...prev,
      [symptomKey]: {
        ...prev[symptomKey as keyof typeof prev],
        severity: severity
      }
    }));
  };

  const handleFileChange = (selectedFile: File | null) => {
    setError(null)
    if (!selectedFile) return
    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"]
    if (!validTypes.includes(selectedFile.type)) {
      setError("Please upload a valid image (PNG, JPG, or WEBP)")
      return
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size should be less than 5MB")
      return
    }
    setFile(selectedFile)
    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result as string)
    reader.readAsDataURL(selectedFile)
  }

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files[0])
    }
  }, [])

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget
    const rect = card.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    const rotateX = (y - centerY) / 20
    const rotateY = (centerX - x) / 20
    setCardRotation({ x: rotateX, y: rotateY })
  }

  const handleCardLeave = () => {
    setCardRotation({ x: 0, y: 0 })
  }

  useEffect(() => {
    if (isLoading) {
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval)
            return 100
          }
          return prev + 1
        })
      }, 30)
      return () => clearInterval(interval)
    } else {
      setProgress(0)
    }
  }, [isLoading])

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  if (!userDetails) {
    setError("User details not loaded. Please re-login.");
    return;
  }
  
  if (!file) {
    setError("Please upload an MRI scan image");
    return;
  }

  setIsLoading(true);
  setError(null); // Clear previous errors
  
  const formData = new FormData();
  formData.append("file", file);
  formData.append("patient_email", userDetails.email);
  
  // Add symptoms if any are selected
  const activeSymptoms = Object.entries(symptoms)
    .filter(([_, data]) => data.present)
    .reduce((acc, [key, data]) => {
      acc[key] = data;
      return acc;
    }, {} as any);
  
  if (Object.keys(activeSymptoms).length > 0) {
    formData.append("symptoms", JSON.stringify(activeSymptoms));
    console.log("📋 Sending symptoms:", activeSymptoms);
  }

  try {
    const token = localStorage.getItem("token");
    
    const response = await axios.post("https://ensembrain-ai.onrender.com/upload", formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data"
      }
    });

    console.log("✅ Upload response:", response.data);

    if (response.data.status === "success") {
      localStorage.setItem("sessionId", response.data.session_id);
      localStorage.setItem("sessionId", response.data.session_id);
      
      if (response.data.patient_details) {
        const updatedDetails = {
          ...response.data.patient_details,
          email: userDetails.email || localStorage.getItem("patient_email") || "unknown@example.com"
        };
        localStorage.setItem("userDetails", JSON.stringify(updatedDetails));
        setUserDetails(updatedDetails);
      }

      // Reset form
      setFile(null);
      setPreview(null);
      setError(null);
      setShowSymptomForm(false);
      setSymptoms({
        headache: { present: false, severity: "mild" },
        vision_changes: { present: false, severity: "mild" },
        hormonal_issues: { present: false, severity: "mild" },
        seizures: { present: false, severity: "mild" },
        memory_loss: { present: false, severity: "mild" },
        personality_changes: { present: false, severity: "mild" },
        balance_issues: { present: false, severity: "mild" },
        hearing_loss: { present: false, severity: "mild" },
        speech_difficulty: { present: false, severity: "mild" },
        weakness: { present: false, severity: "mild" },
        nausea_vomiting: { present: false, severity: "mild" },
        fatigue: { present: false, severity: "mild" }
      });

      router.push("/analysis");
    } else {
      setError("Analysis failed: " + (response.data.message || "Unknown error"));
    }
  } catch (err: any) {
    console.error("❌ Upload/Analysis error:", err);
    
    // Better error handling
    let errorMessage = "Upload failed. Please try again.";
    
    if (err.response) {
      // Server responded with error
      errorMessage = err.response.data?.detail || err.response.data?.message || `Server error: ${err.response.status}`;
    } else if (err.request) {
      // Request made but no response
      errorMessage = "Cannot connect to server. Please check if the backend is running on https://ensembrain-ai.onrender.com";
    } else {
      // Something else happened
      errorMessage = err.message || "An unexpected error occurred";
    }
    
    setError(errorMessage);
  } finally {
    setIsLoading(false);
  }
};

  const handleReset = () => {
    setFile(null)
    setPreview(null)
    setName("")
    setAge("")
    setGender("")
    setPhone("")
    setLocation("")
    setError(null)
  }

  // NEW: Use stored userDetails for display if available
  const displayDetails = userDetails || { name: '', age: '', gender: '', phone: '', location: '' }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 font-poppins">
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="glass-header fixed top-0 inset-x-0 z-50"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button className="md:hidden mr-4 text-white focus:outline-none" onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl brand-gradient-bg flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold brand-gradient-text">EnsemBrain</span>
            </Link>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/solutions" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">Solutions</Link>
            <Link href="/who-we-serve" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">Who We Serve</Link>
            <Link href="/about" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">About</Link>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden md:inline text-sm text-gray-700 dark:text-gray-300">
              Welcome, {displayDetails.name || 'User'}
            </span>
            <button onClick={toggleTheme} className="px-4 py-2 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50 dark:border-gray-700 dark:text-blue-300">
              {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg text-white brand-gradient-bg hover:opacity-95"
            >
              Logout
            </button>
          </div>
        </div>
      </motion.header>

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

      <main className="flex-grow flex items-center justify-center pt-24 md:pl-64">
        <motion.div
          variants={section}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.5 }}
          className="container mx-auto px-4 py-8 max-w-7xl"
        >
          <div className="glass-card p-8 dark:bg-gray-800/50">
            <form onSubmit={handleSubmit} className="p-6">
              <h2 className="text-3xl md:text-4xl font-extrabold mb-6 brand-gradient-text text-center">
                Your Details
              </h2>
              
              {/* Display User Details (Read-Only) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="p-3 bg-blue-50 dark:bg-gray-700 rounded-md">
                  <label className="text-sm text-gray-600 dark:text-gray-400">Name</label>
                  <p className="font-medium text-gray-800 dark:text-white">{displayDetails.name}</p>
                </div>
                <div className="p-3 bg-blue-50 dark:bg-gray-700 rounded-md">
                  <label className="text-sm text-gray-600 dark:text-gray-400">Age</label>
                  <p className="font-medium text-gray-800 dark:text-white">{displayDetails.age}</p>
                </div>
                <div className="p-3 bg-blue-50 dark:bg-gray-700 rounded-md">
                  <label className="text-sm text-gray-600 dark:text-gray-400">Gender</label>
                  <p className="font-medium text-gray-800 dark:text-white">{displayDetails.gender}</p>
                </div>
                <div className="p-3 bg-blue-50 dark:bg-gray-700 rounded-md">
                  <label className="text-sm text-gray-600 dark:text-gray-400">Phone</label>
                  <p className="font-medium text-gray-800 dark:text-white">{displayDetails.phone}</p>
                </div>
                <div className="p-3 bg-blue-50 dark:bg-gray-700 rounded-md md:col-span-2">
                  <label className="text-sm text-gray-600 dark:text-gray-400">Location</label>
                  <p className="font-medium text-gray-800 dark:text-white">{displayDetails.location}</p>
                </div>
              </div>

              <div className="text-center mb-6">
                <Link
                  href="/my-profile"
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Edit Profile →
                </Link>
              </div>

              <motion.div
    variants={section}
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.5 }}
    className="mb-8"
  >
    <div className="glass-card p-8 dark:bg-gray-800/50">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold brand-gradient-text">
            Symptom Assessment (Optional)
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            💡 Adding your symptoms helps our AI provide more accurate analysis by combining MRI data with clinical symptoms
          </p>
        </div>
        <button
          onClick={() => setShowSymptomForm(!showSymptomForm)}
          className={`px-6 py-3 rounded-lg font-medium transition-all ${
            showSymptomForm
              ? "bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-300"
              : "brand-gradient-bg text-white"
          }`}
        >
          {showSymptomForm ? "Hide Symptoms" : "Add Symptoms"}
        </button>
      </div>

      {showSymptomForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="space-y-4"
        >
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-l-4 border-blue-600 mb-6">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              <strong>How it works:</strong> Select symptoms you're experiencing and their severity. 
              Our AI will fuse this information with your MRI scan for a more comprehensive analysis.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(symptomLabels).map(([key, label]) => (
              <div
                key={key}
                className={`p-4 rounded-lg border-2 transition-all ${
                  symptoms[key as keyof typeof symptoms].present
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                    : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id={key}
                    checked={symptoms[key as keyof typeof symptoms].present}
                    onChange={() => handleSymptomToggle(key)}
                    className="mt-1 w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex-1">
                    <label
                      htmlFor={key}
                      className="font-medium text-gray-800 dark:text-white cursor-pointer"
                    >
                      {label}
                    </label>
                    
                    {symptoms[key as keyof typeof symptoms].present && (
                      <div className="mt-3">
                        <label className="text-sm text-gray-600 dark:text-gray-400 mb-2 block">
                          Severity:
                        </label>
                        <div className="flex gap-2">
                          {["mild", "moderate", "severe"].map((severity) => (
                            <button
                              key={severity}
                              type="button"
                              onClick={() => handleSeverityChange(key, severity)}
                              className={`px-3 py-1 rounded text-sm font-medium transition-all ${
                                symptoms[key as keyof typeof symptoms].severity === severity
                                  ? severity === "severe"
                                    ? "bg-red-500 text-white"
                                    : severity === "moderate"
                                    ? "bg-yellow-500 text-white"
                                    : "bg-green-500 text-white"
                                  : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                              }`}
                            >
                              {severity.charAt(0).toUpperCase() + severity.slice(1)}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-l-4 border-green-600">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              <strong>✓ Selected Symptoms:</strong> {
                Object.entries(symptoms).filter(([_, data]) => data.present).length === 0
                  ? "None (Analysis will use MRI only)"
                  : Object.entries(symptoms)
                      .filter(([_, data]) => data.present)
                      .map(([key, data]) => `${symptomLabels[key as keyof typeof symptomLabels]} (${data.severity})`)
                      .join(", ")
              }
            </p>
          </div>
        </motion.div>
      )}
    </div>
  </motion.div>

              <motion.div
                variants={section}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.5 }}
              >
                <h2 className="text-3xl md:text-4xl font-extrabold mb-6 brand-gradient-text text-center">
                  Upload MRI Scan
                </h2>
                <div
                  className={`border-2 border-dashed rounded-lg p-8 mb-6 text-center cursor-pointer transition-all
                    ${isDragging ? "border-blue-500 bg-blue-50/50 dark:bg-gray-800/50" : "border-blue-200 dark:border-gray-700 hover:border-blue-400"}
                    ${error ? "border-red-300 shake-animation" : ""}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={handleUploadClick}
                  onMouseMove={handleCardMove}
                  onMouseLeave={handleCardLeave}
                  style={{ transform: `rotateX(${cardRotation.x}deg) rotateY(${cardRotation.y}deg)` }}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={(e) => handleFileChange(e.target.files ? e.target.files[0] : null)}
                  />
                  {preview ? (
                    <div className="flex flex-col items-center">
                      <motion.img
                        initial={{ opacity: 0, scale: 0.98 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true, amount: 0.5 }}
                        transition={{ duration: 0.6 }}
                        src={preview}
                        alt="MRI Preview"
                        className="max-h-48 max-w-full mb-4 rounded-md shadow-2xl hover:shadow-glow transition-shadow"
                      />
                      <p className="text-sm text-black-600 dark:text-black-300 brand-gradient-text">
                        Click or drag to replace
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <Brain className="h-16 w-16 text-blue-600 dark:text-blue-300 mb-4" />
                      <p className="text-lg font-medium text-black-600 dark:text-black-300 brand-gradient-text">
                        Drag & drop your MRI scan here
                      </p>
                      <p className="text-sm text-black-600 dark:text-black-300 mt-2">
                        or click to browse (PNG, JPG, WEBP, max 5MB)
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>

              {error && <div className="text-red-500 text-sm mb-4 text-center shake-animation">{error}</div>}

              {isLoading && (
                <div className="w-full h-2 bg-blue-50 dark:bg-gray-800 rounded-full mb-6 overflow-hidden">
                  <div
                    className="h-full brand-gradient-bg transition-all duration-300 rounded-full"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              )}

              <button
                type="submit"
                disabled={!file || isLoading}
                className={`w-full py-3 px-4 rounded-md font-medium text-white 
                  transition-all transform hover:scale-[1.02] active:scale-95 brand-gradient-bg
                  ${!file || isLoading ? "opacity-70 cursor-not-allowed" : "hover:shadow-glow"}`}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin mr-2">
                      <Brain size={20} />
                    </div>
                    Analyzing Image...
                  </div>
                ) : (
                  "Analyze MRI Scan"
                )}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="w-full mt-4 py-3 px-4 rounded-md font-medium text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-gray-800 hover:bg-blue-100 dark:hover:bg-gray-700 transition-all"
              >
                Reset
              </button>
            </form>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
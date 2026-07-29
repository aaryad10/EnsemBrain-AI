"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Brain, Home, User, Edit2, Save, X, Calendar, FileText } from "lucide-react"
import { motion } from "framer-motion"

interface UserDetails {
  email: string
  name: string
  age: string
  gender: string
  phone: string
  location: string
  registration_date?: string
}

interface Scan {
  scan_id: string
  session_id: string
  predicted_class: string
  confidence: string
  scan_date: string
  report_id: string
  tumor_metrics: any
}

export default function MyProfilePage() {
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null)
  const [scans, setScans] = useState<Scan[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const [editedDetails, setEditedDetails] = useState<UserDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
      return
    }

    loadProfileData()
  }, [])

  const loadProfileData = async () => {
    setLoading(true)
    const token = localStorage.getItem("token")
    const patientEmail = localStorage.getItem("patient_email")

    if (!patientEmail) {
      setError("No patient email found. Please re-login.")
      return
    }

    try {
      // Load profile
      const profileRes = await axios.get(`https://ensembrain-ai.onrender.com/patient/profile/${patientEmail}`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (profileRes.data.status === "success") {
        setUserDetails(profileRes.data.profile)
        setEditedDetails(profileRes.data.profile)
        localStorage.setItem("userDetails", JSON.stringify(profileRes.data.profile))
      }

      // Load scan history
      const scansRes = await axios.get(`https://ensembrain-ai.onrender.com/patient/scans/${patientEmail}`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (scansRes.data.status === "success") {
        setScans(scansRes.data.scans)
      }
    } catch (err: any) {
      console.error("Profile load error:", err)
      setError("Failed to load profile data")
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!editedDetails) return

    setSaving(true)
    setError(null)
    setSuccess(null)

    try {
      const token = localStorage.getItem("token")
      const response = await axios.put(
        "https://ensembrain-ai.onrender.com/patient/profile",
        {
          email: editedDetails.email,
          name: editedDetails.name,
          age: parseInt(editedDetails.age),
          gender: editedDetails.gender,
          phone: editedDetails.phone,
          location: editedDetails.location
        },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (response.data.status === "success") {
        setUserDetails(editedDetails)
        localStorage.setItem("userDetails", JSON.stringify(editedDetails))
        setSuccess("Profile updated successfully!")
        setIsEditing(false)
        setTimeout(() => setSuccess(null), 3000)
      }
    } catch (err: any) {
      console.error("Save error:", err)
      setError(err.response?.data?.detail || "Failed to update profile")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg font-medium text-gray-700 dark:text-gray-300">Loading your profile...</p>
        </div>
      </div>
    )
  }

  if (!userDetails) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="text-center p-8 glass-card">
          <User className="h-16 w-16 text-blue-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Profile Not Found</h2>
          <p className="text-gray-600 mb-6">Please re-login to continue.</p>
          <button
            onClick={() => router.push("/login")}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
          >
            Go to Login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="glass-header fixed top-0 inset-x-0 z-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl brand-gradient-bg flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold brand-gradient-text">EnsemBrain</span>
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:underline"
          >
            <Home size={20} />
            <span className="hidden sm:inline">Back to Dashboard</span>
          </Link>
        </div>
      </header>

      <main className="pt-24 pb-8 px-4">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Profile Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-8 dark:bg-gray-800/50"
          >
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-bold brand-gradient-text">My Profile</h1>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
                >
                  <Edit2 size={18} />
                  Edit Profile
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all disabled:opacity-50"
                  >
                    <Save size={18} />
                    {saving ? "Saving..." : "Save"}
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false)
                      setEditedDetails(userDetails)
                      setError(null)
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all"
                  >
                    <X size={18} />
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
                {success}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 block mb-1">Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedDetails?.name || ""}
                    onChange={(e) => setEditedDetails({ ...editedDetails!, name: e.target.value })}
                    className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                ) : (
                  <p className="p-3 bg-blue-50 dark:bg-gray-700 rounded-lg font-medium">{userDetails.name}</p>
                )}
              </div>

              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 block mb-1">Age</label>
                {isEditing ? (
                  <input
                    type="number"
                    value={editedDetails?.age || ""}
                    onChange={(e) => setEditedDetails({ ...editedDetails!, age: e.target.value })}
                    className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                ) : (
                  <p className="p-3 bg-blue-50 dark:bg-gray-700 rounded-lg font-medium">{userDetails.age}</p>
                )}
              </div>

              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 block mb-1">Gender</label>
                {isEditing ? (
                  <select
                    value={editedDetails?.gender || ""}
                    onChange={(e) => setEditedDetails({ ...editedDetails!, gender: e.target.value })}
                    className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                ) : (
                  <p className="p-3 bg-blue-50 dark:bg-gray-700 rounded-lg font-medium">{userDetails.gender}</p>
                )}
              </div>

              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 block mb-1">Phone</label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={editedDetails?.phone || ""}
                    onChange={(e) => setEditedDetails({ ...editedDetails!, phone: e.target.value })}
                    className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                ) : (
                  <p className="p-3 bg-blue-50 dark:bg-gray-700 rounded-lg font-medium">{userDetails.phone}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="text-sm text-gray-600 dark:text-gray-400 block mb-1">Location</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedDetails?.location || ""}
                    onChange={(e) => setEditedDetails({ ...editedDetails!, location: e.target.value })}
                    className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                ) : (
                  <p className="p-3 bg-blue-50 dark:bg-gray-700 rounded-lg font-medium">{userDetails.location}</p>
                )}
              </div>

              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 block mb-1">Email</label>
                <p className="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg font-medium text-gray-500">
                  {userDetails.email} (cannot be changed)
                </p>
              </div>

              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 block mb-1">Member Since</label>
                <p className="p-3 bg-blue-50 dark:bg-gray-700 rounded-lg font-medium">
                  {userDetails.registration_date ? new Date(userDetails.registration_date).toLocaleDateString() : "N/A"}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Scan History */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-8 dark:bg-gray-800/50"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold brand-gradient-text flex items-center gap-2">
                <FileText size={24} />
                MRI Scan History
              </h2>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {scans.length} scan{scans.length !== 1 ? "s" : ""} total
              </span>
            </div>

            {scans.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">No scans uploaded yet</p>
                <Link
                  href="/dashboard"
                  className="mt-4 inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
                >
                  Upload Your First Scan
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {scans.map((scan, idx) => (
                  <motion.div
                    key={scan.scan_id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="p-4 bg-blue-50 dark:bg-gray-700 rounded-lg hover:shadow-lg transition-all"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="px-3 py-1 bg-blue-200 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs font-medium">
                            {scan.predicted_class.replace("_", " ").toUpperCase()}
                          </span>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            Confidence: {(parseFloat(scan.confidence) * 100).toFixed(2)}%
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Scan ID: {scan.scan_id}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                          Date: {new Date(scan.scan_date).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            localStorage.setItem("sessionId", scan.session_id)
                            router.push("/analysis")
                          }}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all text-sm"
                        >
                          View Details
                        </button>
                        {scan.report_id && (
                          <button
                            onClick={() => window.open(`https://ensembrain-ai.onrender.com/download-report/${scan.report_id}`, "_blank")}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all text-sm"
                          >
                            Download Report
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  )
}
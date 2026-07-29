// "use client";

// import type React from "react";
// import { useState, useEffect, useRef } from "react";
// import axios from "axios";
// import { Home, Upload, MessageSquare, ChevronRight, Moon, Sun, LogOut, Download, User } from "lucide-react";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import { Brain } from "lucide-react"
// import { BrainCircuit } from "lucide-react"
// import { motion } from "framer-motion"

// interface UserDetails {
//   name: string;
//   age: string;
//   gender: string;
//   phone: string;
//   location: string;
//   email?: string;
// }

// interface PredictionResult {
//   predicted_class: string;
//   confidence: number;
//   heatmap: string;
//   segmentation: string;
//   tumor_metrics?: any;
//   labeled_heatmap?: string;
//   integrated_gradients?: string;
// }

// interface ChatMessage {
//   role: "user" | "assistant";
//   content: string;
// }

// interface ApiResponse {
//   status: "success";
//   session_id?: string;
//   prediction: PredictionResult;
//   recommendations: string;
//   response?: string;
//   clinical_insights?: any;
// }

// interface Doctor {
//   name: string;
//   address: string;
//   rating: number | string;
// }

// interface MatchedDoctor {
//   doctor_id: string;
//   name: string;
//   specialization: string;
//   city: string;
//   state: string;
//   experience_years: string;
//   qualification: string;
//   consultation_fee: string;
//   match_score: number;
// }

// export default function AnalysisPage() {
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
//   const [result, setResult] = useState<ApiResponse | null>(null);
//   const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
//   const [chatInput, setChatInput] = useState("");
//   const [isTyping, setIsTyping] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [sessionId, setSessionId] = useState<string | null>(null);
//   const [showTooltip, setShowTooltip] = useState<{heatmap: boolean, segmentation: boolean}>({heatmap: false, segmentation: false});
//   const [theme, setTheme] = useState("light");
//   const [doctors, setDoctors] = useState<Doctor[]>([]);
//   const [doctorsLoading, setDoctorsLoading] = useState(false);
//   const [viewMode, setViewMode] = useState<"heatmap" | "segmentation" | "both">("both");
//   const [isGeneratingReport, setIsGeneratingReport] = useState(false);
//   const [reportError, setReportError] = useState<string | null>(null);
//   const router = useRouter();
//   const chatContainerRef = useRef<HTMLDivElement>(null);
//   const [matchedDoctors, setMatchedDoctors] = useState<MatchedDoctor[]>([]);
//   const [showDoctors, setShowDoctors] = useState(false);
//   const [isRequestingConsultation, setIsRequestingConsultation] = useState(false);
//   const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
//   const [hydrated, setHydrated] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [clinicalInsights, setClinicalInsights] = useState<any>(null);
//   const [insightViewMode, setInsightViewMode] = useState<"patient" | "doctor">("patient");
//   const [selectedVisualization, setSelectedVisualization] = useState<"gradcam" | "integrated" | "labeled">("gradcam");
//   const [claraInitialized, setClaraInitialized] = useState(false);

//   const section = {
//     hidden: { opacity: 0, y: 30 },
//     visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
//   }

//   console.log('AnalysisPage is rendering...');
//   console.log('clinicalInsights:', clinicalInsights);

//   useEffect(() => {
//     setHydrated(true);
//   }, []);

//   const loadDoctors = (userDetails: UserDetails, result: ApiResponse) => {
//     setDoctorsLoading(true);
    
//     const { age, location } = userDetails;
//     const { predicted_class } = result.prediction;
    
//     let specialist = "neurologist";
//     if (predicted_class === "no_tumor") specialist = "general physician";
//     else if (predicted_class.includes("pituitary")) specialist = "endocrinologist";
    
//     const isPediatric = parseInt(age) < 18 ? "pediatric " : "";
//     const searchQuery = `${isPediatric}${specialist} specializing in ${predicted_class.replace("_", " ")} in ${location}`;

//     fetch(`https://places.googleapis.com/v1/places:searchText`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         "X-Goog-Api-Key": process.env.NEXT_PUBLIC_GOOGLE_API_KEY || "",
//         "X-Goog-FieldMask": "places.displayName,places.formattedAddress,places.rating"
//       },
//       body: JSON.stringify({ textQuery: searchQuery })
//     })
//       .then(res => res.json())
//       .then(data => {
//         if (data.places && data.places.length > 0) {
//           setDoctors(data.places.slice(0, 3).map((place: any) => ({
//             name: place.displayName.text,
//             address: place.formattedAddress,
//             rating: place.rating || "N/A"
//           })));
//         }
//       })
//       .catch(err => console.error("Doctors fetch error:", err))
//       .finally(() => setDoctorsLoading(false));
//   };

//   const initializeClara = (resultData: any) => {
//   const tumorType = resultData.prediction.predicted_class.replace(/_/g, " ").toUpperCase();
//   const confidence = (resultData.prediction.confidence * 100).toFixed(1);
//   const metrics = resultData.prediction.tumor_metrics;
//   const insights = resultData.clinical_insights;
//   const symptomFusion = insights?.symptom_fusion;

//   let claraMessage = `Hi! I'm Clara, your AI medical assistant. 🩺\n\n`;
//   claraMessage += `📊 Analysis Summary:\n`;
//   claraMessage += `You have been detected with **${tumorType}** with **${confidence}% confidence**.\n\n`;

//   // ========== QUANTITATIVE TUMOR DETAILS ==========
//   if (metrics) {
//     claraMessage += `📏 Tumor Characteristics (Quantitative Measurements):\n`;
//     claraMessage += `• Tumor Area: ${metrics.area?.toFixed(2) || 'N/A'} pixels²\n`;
//     claraMessage += `• Estimated Volume: ${metrics.volume?.toFixed(2) || 'N/A'} mm³\n`;
//     claraMessage += `• Maximum Diameter: ${metrics.max_diameter?.toFixed(2) || 'N/A'} pixels\n`;
//     claraMessage += `• Boundary Complexity: ${metrics.complexity?.toFixed(2) || 'N/A'} (higher = more irregular)\n`;
//     claraMessage += `• Brain Coverage: ${metrics.coverage_percent?.toFixed(2) || 'N/A'}% of scan area\n`;
//     claraMessage += `• Perimeter: ${metrics.perimeter?.toFixed(2) || 'N/A'} pixels\n\n`;
//   }

//   // ========== QUALITATIVE TUMOR DETAILS ==========
//   if (insights?.growth_risk && insights?.tumor_characteristics) {
//     claraMessage += `🔬 Tumor Characteristics (Qualitative Assessment):\n`;
//     claraMessage += `• Growth Pattern: ${insights.tumor_characteristics.growth_risk || 'N/A'}\n`;
//     claraMessage += `• Risk Level: ${insights.growth_risk.risk_level} (Score: ${insights.growth_risk.risk_score}/100)\n`;
//     claraMessage += `• Treatment Urgency: ${insights.tumor_characteristics.treatment_urgency || 'N/A'}\n`;
    
//     if (insights.growth_risk.risk_factors && insights.growth_risk.risk_factors.length > 0) {
//       claraMessage += `• Risk Factors Identified:\n`;
//       insights.growth_risk.risk_factors.forEach((factor: string) => {
//         claraMessage += `  - ${factor}\n`;
//       });
//     }
//     claraMessage += `\n`;
//   }

//   // ========== AFFECTED BRAIN REGIONS ==========
//   if (insights?.affected_regions && insights.affected_regions.length > 0) {
//     claraMessage += `🧠 Affected Brain Regions:\n`;
//     insights.affected_regions.slice(0, 3).forEach((region: any) => {
//       claraMessage += `• ${region.region}: ${region.confidence}% confidence (${region.severity} severity)\n`;
//     });
//     claraMessage += `\n`;
//   }

//   // ========== SYMPTOMS ANALYSIS ==========
//   if (symptomFusion?.enabled && symptomFusion.detected_symptoms?.length > 0) {
//     claraMessage += `💊 Your Reported Symptoms:\n`;
//     symptomFusion.detected_symptoms.forEach((s: any) => {
//       claraMessage += `• ${s.symptom} - Severity: ${s.severity.toUpperCase()} (${(s.correlation_strength * 100).toFixed(0)}% correlation with findings)\n`;
//     });
    
//     claraMessage += `\n🔗 Symptom-MRI Fusion Analysis:\n`;
//     claraMessage += `${symptomFusion.fusion_explanation}\n\n`;
//     claraMessage += `• Agreement Level: **${symptomFusion.agreement_level.toUpperCase()}**\n`;
//     claraMessage += `• Final Fused Confidence: ${(symptomFusion.final_confidence * 100).toFixed(1)}%\n`;
//     claraMessage += `• Analysis Weight Distribution:\n`;
//     claraMessage += `  - MRI Data: ${symptomFusion.weights?.image_weight || 'N/A'}\n`;
//     claraMessage += `  - Symptom Data: ${symptomFusion.weights?.symptom_weight || 'N/A'}\n\n`;
//   } else {
//     claraMessage += `💊 Symptoms: You didn't mention any additional symptoms in the symptom assessment form. Analysis is based purely on MRI imaging data.\n\n`;
//   }

//   // ========== RECOMMENDATIONS WITH URGENCY ==========
//   if (insights?.growth_risk) {
//     const risk = insights.growth_risk;
//     const urgency = risk.risk_level === "Critical" ? "🚨 IMMEDIATE ACTION REQUIRED" : 
//                    risk.risk_level === "High" ? "⚠️ URGENT (within 48 hours)" :
//                    risk.risk_level === "Moderate" ? "📋 ROUTINE (within 1-2 weeks)" : 
//                    "✅ LOW (regular monitoring)";
    
//     claraMessage += `🎯 Most Preferred Course of Action:\n`;
//     claraMessage += `${insights.patient_explanation?.next_steps || insights.clinical_summary?.recommendation || 'Please consult with a medical specialist for personalized treatment planning.'}\n\n`;
//     claraMessage += `⏰ **Urgency Level:** ${urgency}\n`;
//     claraMessage += `📊 **Risk Score:** ${risk.risk_score}/100\n\n`;
//   }

//   claraMessage += `---\n\n`;
//   claraMessage += `I'm here to answer any questions you have about your diagnosis, treatment options, or next steps. Feel free to ask me anything! 💙`;

//   setChatHistory([{ role: "assistant", content: claraMessage }]);
//   localStorage.setItem("chatHistory", JSON.stringify([{ role: "assistant", content: claraMessage }]));
// };

//   useEffect(() => {
//   const savedTheme = localStorage.getItem("theme") || "light";
//   setTheme(savedTheme);
//   document.documentElement.classList.toggle("dark", savedTheme === "dark");

//   const token = localStorage.getItem("token");
//   if (!token) {
//     router.push("/login");
//     return;
//   }

//   const storedUserDetails = localStorage.getItem("userDetails");
//   const storedSessionId = localStorage.getItem("sessionId");

//   // Load user details
//   if (storedUserDetails) {
//     setUserDetails(JSON.parse(storedUserDetails));
//   } else {
//     const patientEmail = localStorage.getItem("patient_email");
//     if (patientEmail) {
//       axios
//         .get(`https://ensembrain-ai.onrender.com/patient/profile/${patientEmail}`, {
//           headers: { Authorization: `Bearer ${token}` },
//         })
//         .then((res) => {
//           if (res.data.status === "success") {
//             setUserDetails(res.data.profile);
//             localStorage.setItem("userDetails", JSON.stringify(res.data.profile));
//           }
//         })
//         .catch((err) => console.error("Failed to fetch profile:", err));
//     }
//   }

//   // Always try to fetch result from backend using sessionId
//   if (storedSessionId) {
//     setSessionId(storedSessionId);

//     axios
//       .get(`https://ensembrain-ai.onrender.com/result/${storedSessionId}`, {
//         headers: { Authorization: `Bearer ${token}` },
//       })
//       .then((res) => {
//         if (res.data.status === "success") {
//           setResult(res.data);
//           setClinicalInsights(res.data.clinical_insights);

//           // Save ONLY user details if returned — NEVER save the huge result again!
//           if (res.data.patient_details) {
//             setUserDetails(res.data.patient_details);
//             localStorage.setItem("userDetails", JSON.stringify(res.data.patient_details));
//           }
//           if (!claraInitialized) {
//             initializeClara(res.data);
//             setClaraInitialized(true);
//           }
//         }
//       })

//       .catch((err) => {
//         console.error("Failed to fetch result:", err);
//         setError("Could not load analysis. Please upload a new scan.");
//       })
//       .finally(() => {
//         setLoading(false);
//         setHydrated(true);
//       });
//   } else {
//     setError("No session found. Please upload an MRI scan first.");
//     setLoading(false);
//     setHydrated(true);
//   }
// }, [router, claraInitialized]);


//   useEffect(() => {
//     if (sessionId && hydrated) {
//       const loadChatHistory = async () => {
//         try {
//           const token = localStorage.getItem("token");
//           const response = await axios.get(`https://ensembrain-ai.onrender.com/chat/history/${sessionId}`, {
//             headers: { Authorization: `Bearer ${token}` }
//           });
          
//           if (response.data.status === "success" && response.data.messages.length > 0) {
//             const formattedMessages = response.data.messages.map((msg: any) => ({
//               role: msg.role as "user" | "assistant",
//               content: msg.content
//             }));
//             setChatHistory(formattedMessages);
//           }
//         } catch (err) {
//           console.error("Failed to load chat history:", err);
//         }
//       };
      
//       loadChatHistory();
//     }
//   }, [sessionId, hydrated]);

//   const fetchMatchedDoctors = async () => {
//     if (!userDetails || !result) return;

//     try {
//       const response = await axios.get("https://ensembrain-ai.onrender.com/doctors/match", {
//         params: {
//           tumor_type: result.prediction.predicted_class,
//           location: userDetails.location,
//           age: parseInt(userDetails.age),
//           gender: userDetails.gender
//         }
//       });

//       if (response.data.status === "success") {
//         setMatchedDoctors(response.data.matched_doctors);
//         setShowDoctors(true);
//       }
//     } catch (error) {
//       console.error("Error fetching doctors:", error);
//     }
//   };

//   const handleRequestConsultation = async (doctorId: string) => {
//     if (!userDetails || !result || !sessionId) return;

//     setIsRequestingConsultation(true);
//     setSelectedDoctorId(doctorId);

//     try {
//       const response = await axios.post("https://ensembrain-ai.onrender.com/consultation/request", {
//         doctor_id: doctorId,
//         patient_name: userDetails.name,
//         patient_email: userDetails.email || "patient@example.com",
//         patient_age: parseInt(userDetails.age),
//         patient_gender: userDetails.gender,
//         patient_phone: userDetails.phone,
//         tumor_type: result.prediction.predicted_class,
//         confidence: result.prediction.confidence,
//         session_id: sessionId,
//         report_id: ""
//       });

//       if (response.data.status === "success") {
//         alert(`Consultation requested with ${response.data.doctor_name}!\n\nYou have 72 hours of FREE consultation.\n\nConsultation ID: ${response.data.consultation_id}`);
        
//         localStorage.setItem("consultation_id", response.data.consultation_id);
//         router.push(`/patient-chat/${response.data.consultation_id}`);
//       }
//     } catch (error: any) {
//       console.error("Error requesting consultation:", error);
//       alert(error.response?.data?.detail || "Failed to request consultation");
//     } finally {
//       setIsRequestingConsultation(false);
//       setSelectedDoctorId(null);
//     }
//   };

//   const toggleTheme = () => {
//     const newTheme = theme === "light" ? "dark" : "light";
//     setTheme(newTheme);
//     localStorage.setItem("theme", newTheme);
//     document.documentElement.classList.toggle("dark");
//   };

//   const handleLogout = () => {
//     localStorage.removeItem("token");
//     router.push("/login");
//   };

//   const handleChatSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!chatInput.trim() || !sessionId) {
//       setError("No session found. Please upload an MRI first.");
//       return;
//     }
//     const newHistory = [...chatHistory, { role: "user" as const, content: chatInput }];
//     setChatHistory(newHistory);
//     setChatInput("");
//     setIsTyping(true);
//     localStorage.setItem("chatHistory", JSON.stringify(newHistory));

//     try {
//       const token = localStorage.getItem("token");
//       const response = await axios.post<ApiResponse>(
//         "https://ensembrain-ai.onrender.com/chat",
//         {
//           message: chatInput,
//           session_id: sessionId,
//           conversation_history: newHistory,
//         },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       if (response.data.status === "success" && response.data.response) {
//         const updatedHistory = [...newHistory, { role: "assistant" as const, content: response.data.response }];
//         setChatHistory(updatedHistory);
//         localStorage.setItem("chatHistory", JSON.stringify(updatedHistory));
//       } else {
//         setError("Assistant didn't provide a response. Try again.");
//       }
//     } catch (err: any) {
//       console.error("Chat API error:", err.response?.data || err.message);
//       setError("Failed to get response. Please try again.");
//       setChatHistory([...newHistory, { role: "assistant" as const, content: "Error: Could not connect to assistant." }]);
//     } finally {
//       setIsTyping(false);
//       if (chatContainerRef.current) {
//         chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
//       }
//     }
//   };

//   const handleDownloadReport = async () => {
//   if (!sessionId || !userDetails) {
//     setReportError("Unable to generate report. Missing data.");
//     return;
//   }

//   // SAFE EMAIL EXTRACTION — from anywhere
//   const patientEmail = 
//     userDetails.email || 
//     localStorage.getItem("patient_email") || 
//     "patient_" + sessionId.slice(0, 8) + "@ensembrain.com";

//   setIsGeneratingReport(true);
//   setReportError(null);

//   try {
//     const token = localStorage.getItem("token");
    
//     const payload = {
//       session_id: sessionId,
//       patient_email: patientEmail  // ← always sent
//     };
    
//     const response = await axios.post(
//       "https://ensembrain-ai.onrender.com/generate-report",
//       payload,
//       { 
//         headers: { 
//           Authorization: `Bearer ${token}`,
//           'Content-Type': 'application/json'
//         },
//         timeout: 60000
//       }
//     );

//     if (response.data.status === "success") {
//       const downloadUrl = `https://ensembrain-ai.onrender.com${response.data.download_url}`;
//       window.open(downloadUrl, '_blank');
//       setReportError(null);
//     }
//   } catch (err: any) {
//     console.error("Report error:", err);
//     setReportError(
//       err.response?.data?.detail || 
//       "Failed to generate report. Try again."
//     );
//   } finally {
//     setIsGeneratingReport(false);
//   }
// };

//   if (loading || !hydrated) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
//           <p className="text-lg font-medium text-gray-700 dark:text-gray-300">Loading AI Analysis...</p>
//           <p className="text-sm text-gray-500 mt-2">Ensemble model processing your MRI scan</p>
//         </div>
//       </div>
//     );
//   }

//   if (!result || !userDetails) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
//         <div className="text-center p-8 glass-card">
//           <Brain className="h-16 w-16 text-blue-600 mx-auto mb-4" />
//           <h2 className="text-2xl font-bold mb-2">No Analysis Data</h2>
//           <p className="text-gray-600 mb-6">Upload an MRI scan on the home page to get started.</p>
//           <button
//             onClick={() => router.push("/")}
//             className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
//           >
//             Back to Upload
//           </button>
//           {error && <p className="text-red-500 mt-4 text-sm">{error}</p>}
//         </div>
//       </div>
//     );
//   }

// return (
//   <div className="min-h-screen flex flex-col bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 font-poppins">
    
//     {/* Header */}
//     <motion.header
//       initial={{ y: -60, opacity: 0 }}
//       animate={{ y: 0, opacity: 1 }}
//       transition={{ duration: 0.5, ease: "easeOut" }}
//       className="glass-header fixed top-0 inset-x-0 z-50"
//     >
//       <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
//         <Link href="/" className="flex items-center gap-2">
//           <div className="w-10 h-10 rounded-xl brand-gradient-bg flex items-center justify-center">
//             <BrainCircuit className="w-6 h-6 text-white" />
//           </div>
//           <span className="text-xl font-bold brand-gradient-text">EnsemBrain</span>
//         </Link>

//         <div className="hidden md:flex items-center gap-6 text-sm">
//           <Link href="/solutions" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">Solutions</Link>
//           <Link href="/who-we-serve" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">Who We Serve</Link>
//           <Link href="/about" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">About</Link>
//         </div>

//         <div className="flex items-center gap-2">
//           <button onClick={toggleTheme} className="px-4 py-2 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50 dark:border-gray-700 dark:text-blue-300">
//             {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
//           </button>
//           <button
//             onClick={handleLogout}
//             className="px-4 py-2 rounded-lg text-white brand-gradient-bg hover:opacity-95"
//           >
//             Logout
//           </button>
//         </div>
//       </nav>
//     </motion.header>

//     {/* Sidebar */}
//     <aside
//       className={`fixed top-0 left-0 z-20 h-full w-64 pt-20 bg-white dark:bg-gray-800 text-black-600 dark:text-black-300 transform transition-transform duration-300 ease-in-out ${
//         sidebarOpen ? "translate-x-0" : "-translate-x-full"
//       } md:translate-x-0`}
//     >
//       <nav className="h-full p-4">
//         <ul className="space-y-2">
//           <li>
//             <Link
//               href="/dashboard"
//               className="flex items-center p-3 rounded-lg brand-gradient-bg text-white hover:opacity-95 transition-all hover:scale-105 hover:shadow-glow"
//             >
//               <Home className="mr-3" size={20} />
//               <span>Home</span>
//             </Link>
//           </li>
//           <li>
//             <Link
//               href="/my-consultations"
//               className="flex items-center p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-white transition-all hover:scale-105"
//             >
//               <MessageSquare className="mr-3" size={20} />
//               <span>My Consultations</span>
//             </Link>
//           </li>
//           <li>
//             <Link
//               href="/analysis"
//               className="flex items-center p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-white transition-all hover:scale-105"
//             >
//               <Upload className="mr-3" size={20} />
//               <span>Analysis</span>
//             </Link>
//           </li>
//           <li>
//             <Link
//               href="/my-profile"
//               className="flex items-center p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-white transition-all hover:scale-105"
//             >
//               <User className="mr-3" size={20} />
//               <span>My Profile</span>
//             </Link>
//           </li>
//         </ul>
//       </nav>
//     </aside>

//     {/* Main Content */}
//     <main className="flex-grow pt-24 md:pl-64 pb-8">
//       <motion.div
//         variants={section}
//         initial="hidden"
//         whileInView="visible"
//         viewport={{ once: true, amount: 0.5 }}
//         className="container mx-auto px-4 py-8 max-w-7xl"
//       >
//         <div className="glass-card mb-8 p-8 dark:bg-gray-800/50">
          
//           {/* User Details Section */}
//           <motion.div
//             variants={section}
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.5 }}
//           >
//             <h2 className="text-2xl md:text-3xl font-extrabold mb-6 brand-gradient-text text-center">User Details</h2>
//             <div className="space-y-2 mb-6 text-gray-800 dark:text-gray-200">
//               <p><strong>Name:</strong> {userDetails?.name}</p>
//               <p><strong>Age:</strong> {userDetails?.age}</p>
//               <p><strong>Gender:</strong> {userDetails?.gender}</p>
//               <p><strong>Phone:</strong> {userDetails?.phone}</p>
//               <p><strong>Location:</strong> {userDetails?.location}</p>
//             </div>
//           </motion.div>

//           {/* Prediction Results Section */}
//           <motion.div
//             variants={section}
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.5 }}
//           >
//             <h2 className="text-2xl md:text-3xl font-extrabold mb-6 brand-gradient-text text-center">Prediction Results</h2>
            
//             <div className="flex justify-center mb-6">
//               <button
//                 onClick={handleDownloadReport}
//                 disabled={isGeneratingReport}
//                 className="px-6 py-3 rounded-lg text-white brand-gradient-bg hover:opacity-95 disabled:opacity-50 transition-all flex items-center gap-2 shadow-lg hover:shadow-xl"
//               >
//                 {isGeneratingReport ? (
//                   <>
//                     <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
//                     <span>Generating Report...</span>
//                   </>
//                 ) : (
//                   <>
//                     <Download size={20} />
//                     <span>Download Medical Report (PDF)</span>
//                   </>
//                 )}
//               </button>
//             </div>

//             {reportError && (
//               <div className="text-red-500 text-sm mb-4 text-center shake-animation">{reportError}</div>
//             )}
            
//             <div className="flex flex-col md:flex-row items-center mb-6">
//               <div className="md:w-1/2 mb-6 md:mb-0 md:pr-6">
//                 <p className="text-gray-800 dark:text-gray-200 mb-2">Tumor Type:</p>
//                 <p className="text-2xl md:text-3xl font-extrabold brand-gradient-text">
//                   {result?.prediction.predicted_class}
//                 </p>
//                 <p className="text-gray-800 dark:text-gray-200 mt-6 mb-2">Confidence:</p>
//                 <p className="text-2xl md:text-3xl font-extrabold brand-gradient-text">
//                   {((result?.prediction.confidence || 0) * 100).toFixed(2)}%
//                 </p>
//               </div>
              
//               <div className="md:w-1/2 w-full">
//                 <div className="flex justify-center gap-2 mb-4">
//                   <button
//                     onClick={() => setViewMode("heatmap")}
//                     className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
//                       viewMode === "heatmap"
//                         ? "brand-gradient-bg text-white"
//                         : "bg-blue-50 dark:bg-gray-700 text-blue-600 dark:text-blue-300"
//                     }`}
//                   >
//                     Grad-CAM
//                   </button>
//                   <button
//                     onClick={() => setViewMode("segmentation")}
//                     className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
//                       viewMode === "segmentation"
//                         ? "brand-gradient-bg text-white"
//                         : "bg-blue-50 dark:bg-gray-700 text-blue-600 dark:text-blue-300"
//                     }`}
//                   >
//                     Segmentation
//                   </button>
//                   <button
//                     onClick={() => setViewMode("both")}
//                     className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
//                       viewMode === "both"
//                         ? "brand-gradient-bg text-white"
//                         : "bg-blue-50 dark:bg-gray-700 text-blue-600 dark:text-blue-300"
//                     }`}
//                   >
//                     Both
//                   </button>
//                 </div>

//                 <div className={`grid ${viewMode === "both" ? "grid-cols-2 gap-4" : "grid-cols-1"}`}>
//                   {(viewMode === "heatmap" || viewMode === "both") && (
//                     <div className="relative group">
//                       {result?.prediction.heatmap && result.prediction.heatmap.startsWith("data:image/png;base64,") ? (
//                         <div className="relative">
//                           <img
//                             src={result.prediction.heatmap}
//                             alt="Grad-CAM Heatmap"
//                             className="w-full h-auto rounded-md shadow-2xl border border-blue-200 dark:border-gray-700"
//                           />
//                           {viewMode === "both" && <p className="text-center text-sm mt-2 text-gray-600 dark:text-gray-400">Grad-CAM</p>}
//                         </div>
//                       ) : (
//                         <p className="text-red-500">Heatmap not available</p>
//                       )}
//                     </div>
//                   )}

//                   {(viewMode === "segmentation" || viewMode === "both") && (
//                     <div className="relative group">
//                       {result?.prediction.segmentation && result.prediction.segmentation.startsWith("data:image/png;base64,") ? (
//                         <div className="relative">
//                           <img
//                             src={result.prediction.segmentation}
//                             alt="Tumor Segmentation"
//                             className="w-full h-auto rounded-md shadow-2xl border border-blue-200 dark:border-gray-700"
//                           />
//                           {viewMode === "both" && <p className="text-center text-sm mt-2 text-gray-600 dark:text-gray-400">Segmentation</p>}
//                         </div>
//                       ) : (
//                         <p className="text-yellow-500">Segmentation not available</p>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </motion.div>
//         </div>
        
// {/* 🧪 DEBUG BLOCK - Add this temporarily */}
// <div style={{background: 'yellow', padding: '20px', margin: '20px 0'}}>
//   <p><strong>🔍 DEBUG - Clinical Insights Check:</strong></p>
//   <p>result exists: {result ? 'YES' : 'NO'}</p>
//   <p>result.clinical_insights exists: {result?.clinical_insights ? 'YES' : 'NO'}</p>
//   <p>Keys in result: {result ? Object.keys(result).join(', ') : 'none'}</p>
//   {result?.clinical_insights && (
//     <>
//       <p>clinical_insights keys: {Object.keys(result.clinical_insights).join(', ')}</p>
//       <p>clinical_summary exists: {result.clinical_insights.clinical_summary ? 'YES' : 'NO'}</p>
//       <p>patient_explanation exists: {result.clinical_insights.patient_explanation ? 'YES' : 'NO'}</p>
//     </>
//   )}
// </div>


// {/* Chat with Clara Section */}
// <motion.div
//   variants={section}
//   initial="hidden"
//   whileInView="visible"
//   viewport={{ once: true, amount: 0.5 }}
//   className="glass-card p-8 dark:bg-gray-800/50 mb-8"
// >
//   <h2 className="text-2xl md:text-3xl font-extrabold mb-6 brand-gradient-text text-center flex items-center justify-center">
//     <MessageSquare className="mr-2" size={24} />
//     Chat with Clara - Your AI Assistant
//   </h2>

//   <div className="glass-card p-4 rounded-lg max-h-96 overflow-y-auto mb-6 dark:bg-gray-800/50" ref={chatContainerRef}>
//     {chatHistory.length > 0 ? (
//       <div className="space-y-4">
//         {chatHistory.map((message, index) => (
//           <div
//             key={index}
//             className={`p-3 rounded-lg ${
//               message.role === "user"
//                 ? "bg-blue-50 text-blue-600 dark:bg-gray-800 dark:text-blue-300 ml-8"
//                 : "bg-blue-50 text-gray-800 dark:bg-gray-800 dark:text-gray-200 mr-8"
//             }`}
//           >
//             <p className="text-sm">
//               <strong>{message.role === "user" ? "You" : "Clara"}:</strong> {message.content}
//             </p>
//           </div>
//         ))}
//         {isTyping && (
//           <div className="flex space-x-2 justify-start items-center">
//             <div className="typing-dot"></div>
//             <div className="typing-dot"></div>
//             <div className="typing-dot"></div>
//           </div>
//         )}
//       </div>
//     ) : (
//       <p className="text-gray-800 dark:text-gray-200 italic">Start chatting</p>
//     )}
//   </div>

//   {error && <div className="text-red-500 text-sm mb-4 text-center shake-animation">{error}</div>}

//   <form onSubmit={handleChatSubmit} className="flex items-center">
//     <input
//       type="text"
//       value={chatInput}
//       onChange={(e) => setChatInput(e.target.value)}
//       placeholder="Ask a question..."
//       className="flex-1 p-3 rounded-l-md border border-blue-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
//     />
//     <button
//       type="submit"
//       disabled={isTyping || !chatInput.trim()}
//       className="p-3 brand-gradient-bg text-white rounded-r-md hover:opacity-95 disabled:opacity-50 transition-all"
//     >
//       <ChevronRight size={20} />
//     </button>
//   </form>
// </motion.div>

// {/* Matched Doctors Section */}
// <motion.div
//   variants={section}
//   initial="hidden"
//   whileInView="visible"
//   viewport={{ once: true, amount: 0.5 }}
//   className="glass-card p-8 dark:bg-gray-800/50"
// >
//   <h2 className="text-2xl md:text-3xl font-extrabold mb-6 brand-gradient-text text-center">
//     Get Expert Medical Consultation
//   </h2>
  
//   {!showDoctors ? (
//     <div className="text-center">
//       <button
//         onClick={fetchMatchedDoctors}
//         className="px-8 py-4 rounded-lg text-white brand-gradient-bg hover:opacity-95 transition-all font-medium text-lg shadow-lg hover:shadow-xl"
//       >
//         Find Matched Doctors
//       </button>
//       <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">
//         Get matched with specialists based on your diagnosis
//       </p>
//     </div>
//   ) : matchedDoctors.length === 0 ? (
//     <div className="text-center">
//       <p className="text-gray-600 dark:text-gray-400">No doctors found. Try expanding your search.</p>
//     </div>
//   ) : (
//     <div className="space-y-4">
//       {matchedDoctors.map((doctor, idx) => (
//         <motion.div
//           key={doctor.doctor_id}
//           initial={{ opacity: 0, x: -20 }}
//           animate={{ opacity: 1, x: 0 }}
//           transition={{ delay: idx * 0.1 }}
//           className="glass-card p-6 dark:bg-gray-800/50 hover:shadow-xl transition-all"
//         >
//           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//             <div className="flex-1">
//               <div className="flex items-center gap-3 mb-3">
//                 <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
//                   <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
//                   </svg>
//                 </div>
//                 <div>
//                   <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
//                     Dr. {doctor.name}
//                   </h3>
//                   <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
//                     {doctor.specialization}
//                   </p>
//                 </div>
//                 <div className="ml-auto">
//                   <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
//                     {doctor.match_score}% Match
//                   </span>
//                 </div>
//               </div>

//               <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
//                 <div>
//                   <p className="text-gray-600 dark:text-gray-400">Experience</p>
//                   <p className="font-medium text-gray-800 dark:text-white">{doctor.experience_years} years</p>
//                 </div>
//                 <div>
//                   <p className="text-gray-600 dark:text-gray-400">Qualification</p>
//                   <p className="font-medium text-gray-800 dark:text-white">{doctor.qualification}</p>
//                 </div>
//                 <div>
//                   <p className="text-gray-600 dark:text-gray-400">Location</p>
//                   <p className="font-medium text-gray-800 dark:text-white">{doctor.city}, {doctor.state}</p>
//                 </div>
//                 <div>
//                   <p className="text-gray-600 dark:text-gray-400">Fee (after 72h)</p>
//                   <p className="font-medium text-gray-800 dark:text-white">₹{doctor.consultation_fee}</p>
//                 </div>
//               </div>
//             </div>

//             <div className="flex flex-col gap-2">
//               <button
//                 onClick={() => handleRequestConsultation(doctor.doctor_id)}
//                 disabled={isRequestingConsultation && selectedDoctorId === doctor.doctor_id}
//                 className="px-6 py-3 rounded-lg text-white brand-gradient-bg hover:opacity-95 disabled:opacity-50 transition-all font-medium whitespace-nowrap"
//               >
//                 {isRequestingConsultation && selectedDoctorId === doctor.doctor_id ? (
//                   <span className="flex items-center gap-2">
//                     <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
//                     Requesting...
//                   </span>
//                 ) : (
//                   "Request Consultation"
//                 )}
//               </button>
//               <p className="text-xs text-center text-green-600 dark:text-green-400 font-medium">
//                 ✓ Free for 72 hours
//               </p>
//             </div>
//           </div>
//         </motion.div>
//       ))}
//     </div>
//   )}
// </motion.div>

//         {/* Clinical Insights Section */}
//         {clinicalInsights && (
//           <motion.div
//             variants={section}
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.5 }}
//             className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700"
//           >
//             <h2 className="text-2xl md:text-3xl font-extrabold mb-6 brand-gradient-text text-center">
//               Clinical Insights
//             </h2>

//             {/* View Mode Toggle */}
//             <div className="flex justify-center mb-6 gap-2">
//               <button
//                 onClick={() => setInsightViewMode("patient")}
//                 className={`px-6 py-3 rounded-lg font-medium transition-all ${
//                   insightViewMode === "patient"
//                     ? "brand-gradient-bg text-white"
//                     : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
//                 }`}
//               >
//                 Patient View
//               </button>
//               <button
//                 onClick={() => setInsightViewMode("doctor")}
//                 className={`px-6 py-3 rounded-lg font-medium transition-all ${
//                   insightViewMode === "doctor"
//                     ? "brand-gradient-bg text-white"
//                     : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
//                 }`}
//               >
//                 Doctor View
//               </button>
//             </div>

//             {/* PATIENT VIEW */}
//             {insightViewMode === "patient" && clinicalInsights.patient_explanation && (
//               <div className="space-y-6">
//                 {/* Simple Explanation */}
//                 <div className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-l-4 border-blue-600">
//                   <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
//                     <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//                     </svg>
//                     What We Found
//                   </h3>
//                   <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
//                     {clinicalInsights.patient_explanation.simple_explanation}
//                   </p>
//                 </div>

//                 {/* What It Means */}
//                 <div className="p-6 bg-purple-50 dark:bg-purple-900/20 rounded-lg border-l-4 border-purple-600">
//                   <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
//                     <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
//                     </svg>
//                     What This Means for You
//                   </h3>
//                   <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
//                     {clinicalInsights.patient_explanation.what_it_means}
//                   </p>
//                 </div>

//                 {/* Possible Symptoms */}
//                 {clinicalInsights.patient_explanation.possible_symptoms && (
//                   <div className="p-6 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border-l-4 border-yellow-600">
//                     <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
//                       <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
//                       </svg>
//                       Possible Symptoms
//                     </h3>
//                     <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
//                       {clinicalInsights.patient_explanation.possible_symptoms}
//                     </p>
//                   </div>
//                 )}

//                 {/* Next Steps */}
//                 <div className="p-6 bg-green-50 dark:bg-green-900/20 rounded-lg border-l-4 border-green-600">
//                   <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
//                     <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
//                     </svg>
//                     What to Do Next
//                   </h3>
//                   <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
//                     {clinicalInsights.patient_explanation.next_steps}
//                   </p>
//                   {clinicalInsights.patient_explanation.reassurance && (
//                     <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded-md">
//                       <p className="text-sm text-gray-600 dark:text-gray-400 italic">
//                         💙 {clinicalInsights.patient_explanation.reassurance}
//                       </p>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             )}

//             {/* DOCTOR VIEW - Simplified for now */}
//             {insightViewMode === "doctor" && (
//               <div className="p-6 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
//                 <p className="text-gray-700 dark:text-gray-300">Doctor view content will go here</p>
//               </div>
//             )}
//           </motion.div>
//         )}

//         {/* Test marker - keep this */}
//         <div style={{background: 'lime', padding: '20px'}}>
//           <p>✅ Everything rendered successfully up to here</p>
//         </div>
//       </motion.div>
//     </main>
//   </div>
// );
// }



// "use client";

// import React, { useState, useEffect, useRef } from "react";
// import axios from "axios";
// import { Home, Upload, MessageSquare, ChevronRight, Moon, Sun, LogOut, Download, User, FileText, Activity, Stethoscope, Brain } from "lucide-react";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import { BrainCircuit } from "lucide-react";
// import { motion } from "framer-motion";

// interface UserDetails {
//   name: string;
//   age: string;
//   gender: string;
//   phone: string;
//   location: string;
//   email?: string;
// }

// interface PredictionResult {
//   predicted_class: string;
//   confidence: number;
//   heatmap: string;
//   segmentation: string;
//   tumor_metrics?: any;
//   labeled_heatmap?: string;
//   integrated_gradients?: string;
// }

// interface ChatMessage {
//   role: "user" | "assistant";
//   content: string;
// }

// interface ApiResponse {
//   status: "success";
//   session_id?: string;
//   prediction: PredictionResult;
//   recommendations: string;
//   response?: string;
//   clinical_insights?: any;
// }

// interface MatchedDoctor {
//   doctor_id: string;
//   name: string;
//   specialization: string;
//   city: string;
//   state: string;
//   experience_years: string;
//   qualification: string;
//   consultation_fee: string;
//   match_score: number;
// }

// type TabType = "overview" | "insights" | "clara" | "doctors";

// export default function AnalysisPage() {
//   const [activeTab, setActiveTab] = useState<TabType>("overview");
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
//   const [result, setResult] = useState<ApiResponse | null>(null);
//   const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
//   const [chatInput, setChatInput] = useState("");
//   const [isTyping, setIsTyping] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [sessionId, setSessionId] = useState<string | null>(null);
//   const [theme, setTheme] = useState("light");
//   const [viewMode, setViewMode] = useState<"heatmap" | "segmentation" | "both">("both");
//   const [isGeneratingReport, setIsGeneratingReport] = useState(false);
//   const [reportError, setReportError] = useState<string | null>(null);
//   const router = useRouter();
//   const chatContainerRef = useRef<HTMLDivElement>(null);
//   const [matchedDoctors, setMatchedDoctors] = useState<MatchedDoctor[]>([]);
//   const [showDoctors, setShowDoctors] = useState(false);
//   const [isRequestingConsultation, setIsRequestingConsultation] = useState(false);
//   const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
//   const [hydrated, setHydrated] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [clinicalInsights, setClinicalInsights] = useState<any>(null);
//   const [insightViewMode, setInsightViewMode] = useState<"patient" | "doctor">("patient");

//   useEffect(() => {
//     setHydrated(true);
//   }, []);

//   useEffect(() => {
//     const savedTheme = localStorage.getItem("theme") || "light";
//     setTheme(savedTheme);
//     document.documentElement.classList.toggle("dark", savedTheme === "dark");

//     const token = localStorage.getItem("token");
//     if (!token) {
//       router.push("/login");
//       return;
//     }

//     const storedUserDetails = localStorage.getItem("userDetails");
//     const storedSessionId = localStorage.getItem("sessionId");

//     if (storedUserDetails) {
//       setUserDetails(JSON.parse(storedUserDetails));
//     }

//     if (storedSessionId) {
//       setSessionId(storedSessionId);
//       axios
//         .get(`https://ensembrain-ai.onrender.com/result/${storedSessionId}`, {
//           headers: { Authorization: `Bearer ${token}` },
//         })
//         .then((res) => {
//           console.log("🔍 API Response:", res.data);
//           if (res.data.status === "success") {
//             setResult(res.data);
//             setClinicalInsights(res.data.clinical_insights);
//             console.log("✅ Result set:", res.data);
//             console.log("✅ Clinical Insights set:", res.data.clinical_insights);
//           }
//         })
//         .catch((err) => {
//           console.error("❌ Failed to fetch result:", err);
//           setError("Could not load analysis. Please upload a new scan.");
//         })
//         .finally(() => {
//           setLoading(false);
//         });
//     } else {
//       setError("No session found. Please upload an MRI scan first.");
//       setLoading(false);
//     }
//   }, [router]);

//   const toggleTheme = () => {
//     const newTheme = theme === "light" ? "dark" : "light";
//     setTheme(newTheme);
//     localStorage.setItem("theme", newTheme);
//     document.documentElement.classList.toggle("dark");
//   };

//   const handleLogout = () => {
//     localStorage.removeItem("token");
//     router.push("/login");
//   };

//   const handleDownloadReport = async () => {
//     if (!sessionId || !userDetails) {
//       setReportError("Unable to generate report. Missing data.");
//       return;
//     }

//     const patientEmail = 
//       userDetails.email || 
//       localStorage.getItem("patient_email") || 
//       "patient_" + sessionId.slice(0, 8) + "@ensembrain.com";

//     setIsGeneratingReport(true);
//     setReportError(null);

//     try {
//       const token = localStorage.getItem("token");
//       const response = await axios.post(
//         "https://ensembrain-ai.onrender.com/generate-report",
//         { session_id: sessionId, patient_email: patientEmail },
//         { 
//           headers: { 
//             Authorization: `Bearer ${token}`,
//             'Content-Type': 'application/json'
//           },
//           timeout: 60000
//         }
//       );

//       if (response.data.status === "success") {
//         const downloadUrl = `https://ensembrain-ai.onrender.com${response.data.download_url}`;
//         window.open(downloadUrl, '_blank');
//       }
//     } catch (err: any) {
//       console.error("Report error:", err);
//       setReportError(err.response?.data?.detail || "Failed to generate report.");
//     } finally {
//       setIsGeneratingReport(false);
//     }
//   };

//   const handleChatSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!chatInput.trim() || !sessionId) return;

//     const newHistory = [...chatHistory, { role: "user" as const, content: chatInput }];
//     setChatHistory(newHistory);
//     setChatInput("");
//     setIsTyping(true);

//     try {
//       const token = localStorage.getItem("token");
//       const response = await axios.post<ApiResponse>(
//         "https://ensembrain-ai.onrender.com/chat",
//         {
//           message: chatInput,
//           session_id: sessionId,
//           conversation_history: newHistory,
//         },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
      
//       if (response.data.status === "success" && response.data.response) {
//         const updatedHistory = [...newHistory, { role: "assistant" as const, content: response.data.response }];
//         setChatHistory(updatedHistory);
//       }
//     } catch (err: any) {
//       console.error("Chat API error:", err);
//       setError("Failed to get response.");
//     } finally {
//       setIsTyping(false);
//     }
//   };

//   const fetchMatchedDoctors = async () => {
//     if (!userDetails || !result) return;

//     try {
//       const response = await axios.get("https://ensembrain-ai.onrender.com/doctors/match", {
//         params: {
//           tumor_type: result.prediction.predicted_class,
//           location: userDetails.location,
//           age: parseInt(userDetails.age),
//           gender: userDetails.gender
//         }
//       });

//       if (response.data.status === "success") {
//         setMatchedDoctors(response.data.matched_doctors);
//         setShowDoctors(true);
//       }
//     } catch (error) {
//       console.error("Error fetching doctors:", error);
//     }
//   };

//   const handleRequestConsultation = async (doctorId: string) => {
//     if (!userDetails || !result || !sessionId) return;

//     setIsRequestingConsultation(true);
//     setSelectedDoctorId(doctorId);

//     try {
//       const response = await axios.post("https://ensembrain-ai.onrender.com/consultation/request", {
//         doctor_id: doctorId,
//         patient_name: userDetails.name,
//         patient_email: userDetails.email || "patient@example.com",
//         patient_age: parseInt(userDetails.age),
//         patient_gender: userDetails.gender,
//         patient_phone: userDetails.phone,
//         tumor_type: result.prediction.predicted_class,
//         confidence: result.prediction.confidence,
//         session_id: sessionId,
//         report_id: ""
//       });

//       if (response.data.status === "success") {
//         alert(`Consultation requested with ${response.data.doctor_name}!`);
//         localStorage.setItem("consultation_id", response.data.consultation_id);
//         router.push(`/patient-chat/${response.data.consultation_id}`);
//       }
//     } catch (error: any) {
//       console.error("Error requesting consultation:", error);
//       alert(error.response?.data?.detail || "Failed to request consultation");
//     } finally {
//       setIsRequestingConsultation(false);
//       setSelectedDoctorId(null);
//     }
//   };

//   if (loading || !hydrated) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
//           <p className="text-lg font-medium text-gray-700 dark:text-gray-300">Loading Analysis...</p>
//         </div>
//       </div>
//     );
//   }

//   if (!result || !userDetails) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
//         <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-xl">
//           <Brain className="h-16 w-16 text-blue-600 mx-auto mb-4" />
//           <h2 className="text-2xl font-bold mb-2 text-gray-800 dark:text-white">No Analysis Data</h2>
//           <p className="text-gray-600 dark:text-gray-400 mb-6">Upload an MRI scan to get started.</p>
//           <button
//             onClick={() => router.push("/")}
//             className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//           >
//             Back to Upload
//           </button>
//           {error && <p className="text-red-500 mt-4 text-sm">{error}</p>}
//         </div>
//       </div>
//     );
//   }

//   const tabs = [
//     { id: "overview" as TabType, label: "Overview & Results", icon: FileText },
//     { id: "insights" as TabType, label: "Clinical Insights", icon: Activity },
//     { id: "clara" as TabType, label: "Chat with Clara", icon: MessageSquare },
//     { id: "doctors" as TabType, label: "Find Doctors", icon: Stethoscope },
//   ];

//   return (
//     <div className="min-h-screen flex flex-col bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
//       {/* Header */}
//       <header className="fixed top-0 inset-x-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700">
//         <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
//           <Link href="/" className="flex items-center gap-2">
//             <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
//               <BrainCircuit className="w-6 h-6 text-white" />
//             </div>
//             <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
//               EnsemBrain
//             </span>
//           </Link>

//           <div className="flex items-center gap-2">
//             <button
//               onClick={toggleTheme}
//               className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
//             >
//               {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
//             </button>
//             <button
//               onClick={handleLogout}
//               className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:opacity-90"
//             >
//               Logout
//             </button>
//           </div>
//         </nav>

//         {/* Tab Navigation */}
//         <div className="border-t border-gray-200 dark:border-gray-700">
//           <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//             <div className="flex space-x-1 overflow-x-auto">
//               {tabs.map((tab) => {
//                 const Icon = tab.icon;
//                 return (
//                   <button
//                     key={tab.id}
//                     onClick={() => setActiveTab(tab.id)}
//                     className={`flex items-center gap-2 px-6 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
//                       activeTab === tab.id
//                         ? "border-blue-600 text-blue-600 dark:text-blue-400"
//                         : "border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
//                     }`}
//                   >
//                     <Icon size={18} />
//                     {tab.label}
//                   </button>
//                 );
//               })}
//             </div>
//           </div>
//         </div>
//       </header>

//       {/* Main Content */}
//       <main className="flex-grow pt-32 pb-8">
//         <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
//           {/* Tab 1: Overview & Results */}
//           {activeTab === "overview" && (
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="space-y-8"
//             >
//               {/* User Details */}
//               <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
//                 <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
//                   Patient Information
//                 </h2>
//                 <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
//                   <div>
//                     <p className="text-sm text-gray-600 dark:text-gray-400">Name</p>
//                     <p className="font-semibold text-gray-800 dark:text-white">{userDetails.name}</p>
//                   </div>
//                   <div>
//                     <p className="text-sm text-gray-600 dark:text-gray-400">Age</p>
//                     <p className="font-semibold text-gray-800 dark:text-white">{userDetails.age}</p>
//                   </div>
//                   <div>
//                     <p className="text-sm text-gray-600 dark:text-gray-400">Gender</p>
//                     <p className="font-semibold text-gray-800 dark:text-white">{userDetails.gender}</p>
//                   </div>
//                   <div>
//                     <p className="text-sm text-gray-600 dark:text-gray-400">Phone</p>
//                     <p className="font-semibold text-gray-800 dark:text-white">{userDetails.phone}</p>
//                   </div>
//                   <div className="col-span-2">
//                     <p className="text-sm text-gray-600 dark:text-gray-400">Location</p>
//                     <p className="font-semibold text-gray-800 dark:text-white">{userDetails.location}</p>
//                   </div>
//                 </div>
//               </div>

//               {/* Prediction Results */}
//               <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
//                 <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
//                   AI Prediction Results
//                 </h2>

//                 <div className="grid md:grid-cols-2 gap-8">
//                   {/* Left: Prediction Details */}
//                   <div className="space-y-6">
//                     <div>
//                       <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Detected Tumor Type</p>
//                       <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
//                         {result.prediction.predicted_class.replace(/_/g, " ").toUpperCase()}
//                       </p>
//                     </div>
//                     <div>
//                       <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Confidence Level</p>
//                       <div className="flex items-end gap-2">
//                         <p className="text-3xl font-bold text-green-600 dark:text-green-400">
//                           {(result.prediction.confidence * 100).toFixed(1)}%
//                         </p>
//                         <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-4 mb-2">
//                           <div
//                             className="bg-gradient-to-r from-green-500 to-blue-500 h-4 rounded-full transition-all"
//                             style={{ width: `${result.prediction.confidence * 100}%` }}
//                           ></div>
//                         </div>
//                       </div>
//                     </div>
//                   </div>

//                   {/* Right: Visualizations */}
//                   <div>
//                     <div className="flex justify-center gap-2 mb-4">
//                       <button
//                         onClick={() => setViewMode("heatmap")}
//                         className={`px-4 py-2 rounded-lg text-sm font-medium ${
//                           viewMode === "heatmap"
//                             ? "bg-blue-600 text-white"
//                             : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
//                         }`}
//                       >
//                         Grad-CAM
//                       </button>
//                       <button
//                         onClick={() => setViewMode("segmentation")}
//                         className={`px-4 py-2 rounded-lg text-sm font-medium ${
//                           viewMode === "segmentation"
//                             ? "bg-blue-600 text-white"
//                             : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
//                         }`}
//                       >
//                         Segmentation
//                       </button>
//                       <button
//                         onClick={() => setViewMode("both")}
//                         className={`px-4 py-2 rounded-lg text-sm font-medium ${
//                           viewMode === "both"
//                             ? "bg-blue-600 text-white"
//                             : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
//                         }`}
//                       >
//                         Both
//                       </button>
//                     </div>

//                     <div className={`grid ${viewMode === "both" ? "grid-cols-2 gap-4" : "grid-cols-1"}`}>
//                       {(viewMode === "heatmap" || viewMode === "both") && result.prediction.heatmap && (
//                         <div>
//                           <img
//                             src={result.prediction.heatmap}
//                             alt="Grad-CAM"
//                             className="w-full h-auto rounded-lg shadow-md border-2 border-blue-200 dark:border-blue-800"
//                           />
//                           {viewMode === "both" && (
//                             <p className="text-center text-xs text-gray-600 dark:text-gray-400 mt-2">Grad-CAM</p>
//                           )}
//                         </div>
//                       )}
//                       {(viewMode === "segmentation" || viewMode === "both") && result.prediction.segmentation && (
//                         <div>
//                           <img
//                             src={result.prediction.segmentation}
//                             alt="Segmentation"
//                             className="w-full h-auto rounded-lg shadow-md border-2 border-purple-200 dark:border-purple-800"
//                           />
//                           {viewMode === "both" && (
//                             <p className="text-center text-xs text-gray-600 dark:text-gray-400 mt-2">Segmentation</p>
//                           )}
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </motion.div>
//           )}

//           {/* Tab 2: Clinical Insights */}
//           {activeTab === "insights" && (
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="space-y-8"
//             >
//               <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
//                 <div className="flex justify-between items-center mb-6">
//                   <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
//                     Clinical Insights & Report
//                   </h2>
//                   <button
//                     onClick={handleDownloadReport}
//                     disabled={isGeneratingReport}
//                     className="flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:opacity-90 disabled:opacity-50"
//                   >
//                     {isGeneratingReport ? (
//                       <>
//                         <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
//                         <span>Generating...</span>
//                       </>
//                     ) : (
//                       <>
//                         <Download size={20} />
//                         <span>Download Report</span>
//                       </>
//                     )}
//                   </button>
//                 </div>

//                 {reportError && (
//                   <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300">
//                     {reportError}
//                   </div>
//                 )}

//                 {clinicalInsights ? (
//                   <div className="space-y-6">
//                     <div className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
//                       <h3 className="text-lg font-semibold mb-3 text-gray-800 dark:text-white">
//                         Clinical Summary Available
//                       </h3>
//                       <p className="text-gray-700 dark:text-gray-300">
//                         Detailed clinical insights including affected regions, growth risk assessment, 
//                         and treatment recommendations are available in your downloadable medical report.
//                       </p>
//                     </div>

//                     {clinicalInsights.affected_regions && clinicalInsights.affected_regions.length > 0 && (
//                       <div className="p-6 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
//                         <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">
//                           Affected Brain Regions
//                         </h3>
//                         <div className="space-y-3">
//                           {clinicalInsights.affected_regions.map((region: any, idx: number) => (
//                             <div key={idx} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg">
//                               <span className="font-medium text-gray-800 dark:text-white">{region.region}</span>
//                               <div className="flex items-center gap-3">
//                                 <span className={`px-3 py-1 rounded-full text-xs font-medium ${
//                                   region.severity === "High" 
//                                     ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
//                                     : region.severity === "Moderate"
//                                     ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
//                                     : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
//                                 }`}>
//                                   {region.severity}
//                                 </span>
//                                 <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
//                                   {region.confidence}%
//                                 </span>
//                               </div>
//                             </div>
//                           ))}
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 ) : (
//                   <div className="text-center py-12">
//                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
//                     <p className="text-gray-600 dark:text-gray-400">Loading clinical insights...</p>
//                   </div>
//                 )}
//               </div>
//             </motion.div>
//           )}

//           {/* Tab 3: Chat with Clara */}
//           {activeTab === "clara" && (
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//             >
//               <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
//                 <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
//                   <MessageSquare size={24} />
//                   Chat with Clara - Your AI Medical Assistant
//                 </h2>

//                 <div
//                   ref={chatContainerRef}
//                   className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 h-96 overflow-y-auto mb-4"
//                 >
//                   {chatHistory.length > 0 ? (
//                     <div className="space-y-4">
//                       {chatHistory.map((message, index) => (
//                         <div
//                           key={index}
//                           className={`p-4 rounded-lg ${
//                             message.role === "user"
//                               ? "bg-blue-100 dark:bg-blue-900/30 ml-8"
//                               : "bg-gray-200 dark:bg-gray-700 mr-8"
//                           }`}
//                         >
//                           <p className="text-sm font-semibold mb-1 text-gray-800 dark:text-white">
//                             {message.role === "user" ? "You" : "Clara"}
//                           </p>
//                           <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{message.content}</p>
//                         </div>
//                       ))}
//                       {isTyping && (
//                         <div className="flex space-x-2 items-center">
//                           <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
//                           <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
//                           <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
//                         </div>
//                       )}
//                     </div>
//                   ) : (
//                     <p className="text-center text-gray-500 dark:text-gray-400 italic">
//                       Start a conversation with Clara...
//                     </p>
//                   )}
//                 </div>

//                 {error && (
//                   <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-red-700 dark:text-red-300 text-sm">
//                     {error}
//                   </div>
//                 )}

//                 <form onSubmit={handleChatSubmit} className="flex gap-2">
//                   <input
//                     type="text"
//                     value={chatInput}
//                     onChange={(e) => setChatInput(e.target.value)}
//                     placeholder="Ask Clara anything about your diagnosis..."
//                     className="flex-1 p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
//                   />
//                   <button
//                     type="submit"
//                     disabled={isTyping || !chatInput.trim()}
//                     className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition-all"
//                   >
//                     <ChevronRight size={20} />
//                   </button>
//                 </form>
//               </div>
//             </motion.div>
//           )}

//           {/* Tab 4: Find Doctors */}
//           {activeTab === "doctors" && (
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//             >
//               <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
//                 <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
//                   <Stethoscope size={24} />
//                   Get Expert Medical Consultation
//                 </h2>

//                 {!showDoctors ? (
//                   <div className="text-center py-12">
//                     <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
//                       <Stethoscope size={40} className="text-blue-600" />
//                     </div>
//                     <h3 className="text-xl font-semibold mb-3 text-gray-800 dark:text-white">
//                       Find Matched Specialists
//                     </h3>
//                     <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
//                       Get matched with top specialists based on your diagnosis, location, and medical profile.
//                     </p>
//                     <button
//                       onClick={fetchMatchedDoctors}
//                       className="px-8 py-4 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium text-lg hover:opacity-90 transition-all shadow-lg"
//                     >
//                       Find Matched Doctors
//                     </button>
//                   </div>
//                 ) : matchedDoctors.length === 0 ? (
//                   <div className="text-center py-12">
//                     <p className="text-gray-600 dark:text-gray-400">No doctors found. Try expanding your search.</p>
//                   </div>
//                 ) : (
//                   <div className="space-y-4">
//                     {matchedDoctors.map((doctor, idx) => (
//                       <motion.div
//                         key={doctor.doctor_id}
//                         initial={{ opacity: 0, x: -20 }}
//                         animate={{ opacity: 1, x: 0 }}
//                         transition={{ delay: idx * 0.1 }}
//                         className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:shadow-xl transition-all"
//                       >
//                         <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
//                           <div className="flex-1">
//                             <div className="flex items-start gap-4 mb-4">
//                               <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 rounded-full flex items-center justify-center flex-shrink-0">
//                                 <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
//                                 </svg>
//                               </div>
//                               <div className="flex-1">
//                                 <div className="flex items-center gap-3 mb-2">
//                                   <h3 className="text-xl font-bold text-gray-800 dark:text-white">
//                                     Dr. {doctor.name}
//                                   </h3>
//                                   <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
//                                     {doctor.match_score}% Match
//                                   </span>
//                                 </div>
//                                 <p className="text-blue-600 dark:text-blue-400 font-medium mb-3">
//                                   {doctor.specialization}
//                                 </p>
//                                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
//                                   <div>
//                                     <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Experience</p>
//                                     <p className="font-semibold text-gray-800 dark:text-white">{doctor.experience_years} years</p>
//                                   </div>
//                                   <div>
//                                     <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Qualification</p>
//                                     <p className="font-semibold text-gray-800 dark:text-white">{doctor.qualification}</p>
//                                   </div>
//                                   <div>
//                                     <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Location</p>
//                                     <p className="font-semibold text-gray-800 dark:text-white">{doctor.city}, {doctor.state}</p>
//                                   </div>
//                                   <div>
//                                     <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Fee (after 72h)</p>
//                                     <p className="font-semibold text-gray-800 dark:text-white">₹{doctor.consultation_fee}</p>
//                                   </div>
//                                 </div>
//                               </div>
//                             </div>
//                           </div>

//                           <div className="flex flex-col gap-3">
//                             <button
//                               onClick={() => handleRequestConsultation(doctor.doctor_id)}
//                               disabled={isRequestingConsultation && selectedDoctorId === doctor.doctor_id}
//                               className="px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium hover:opacity-90 disabled:opacity-50 transition-all whitespace-nowrap"
//                             >
//                               {isRequestingConsultation && selectedDoctorId === doctor.doctor_id ? (
//                                 <span className="flex items-center gap-2">
//                                   <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
//                                   Requesting...
//                                 </span>
//                               ) : (
//                                 "Request Consultation"
//                               )}
//                             </button>
//                             <p className="text-xs text-center text-green-600 dark:text-green-400 font-semibold">
//                               ✓ Free for 72 hours
//                             </p>
//                           </div>
//                         </div>
//                       </motion.div>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             </motion.div>
//           )}

//           {/* Debug Panel - Add this temporarily to see what data is available */}
//           <div className="mt-8 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
//             <h3 className="font-bold text-yellow-800 dark:text-yellow-300 mb-2">🔍 Debug Info (Remove in production)</h3>
//             <div className="text-xs text-yellow-700 dark:text-yellow-400 space-y-1">
//               <p>✓ Result exists: {result ? "YES" : "NO"}</p>
//               <p>✓ Clinical Insights exists: {clinicalInsights ? "YES" : "NO"}</p>
//               <p>✓ User Details exists: {userDetails ? "YES" : "NO"}</p>
//               <p>✓ Session ID: {sessionId || "NOT SET"}</p>
//               <p>✓ Active Tab: {activeTab}</p>
//               {clinicalInsights && (
//                 <>
//                   <p>✓ Affected Regions: {clinicalInsights.affected_regions?.length || 0}</p>
//                   <p>✓ Growth Risk: {clinicalInsights.growth_risk ? "YES" : "NO"}</p>
//                   <p>✓ Clinical Summary: {clinicalInsights.clinical_summary ? "YES" : "NO"}</p>
//                   <p>✓ Patient Explanation: {clinicalInsights.patient_explanation ? "YES" : "NO"}</p>
//                 </>
//               )}
//             </div>
//           </div>
//         </div>
//       </main>
//     </div>
//   );
// }


"use client";

import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Home, Upload, MessageSquare, ChevronRight, Moon, Sun, LogOut, Download, User, FileText, Activity, Stethoscope, Brain, AlertCircle, CheckCircle, Info } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrainCircuit } from "lucide-react";
import { motion } from "framer-motion";

interface UserDetails {
  name: string;
  age: string;
  gender: string;
  phone: string;
  location: string;
  email?: string;
}

interface PredictionResult {
  predicted_class: string;
  confidence: number;
  heatmap: string;
  segmentation: string;
  tumor_metrics?: any;
  labeled_heatmap?: string;
  integrated_gradients?: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ClinicalInsights {
  affected_regions: Array<{
    region: string;
    confidence: number;
    severity: string;
  }>;
  growth_risk: {
    risk_score: number;
    risk_level: string;
    base_assessment: string;
    risk_factors: string[];
  };
  patient_explanation: {
    simple_explanation: string;
    what_it_means: string;
    possible_symptoms: string;
    next_steps: string;
    reassurance: string;
  };
  clinical_summary: {
    clinical_impression: string;
    recommendation: string;
    differential_diagnosis: string[];
    next_steps: string[];
    urgency_level: string;
  };
  tumor_characteristics: {
    growth_risk: string;
    urgency: string;
    typical_regions: string[];
    symptoms: string[];
    treatment_urgency: string;
    prognosis_factors: string[];
  };
  symptom_fusion?: {
    enabled: boolean;
    message?: string;
    fusion_explanation?: string;
  };
}

interface ApiResponse {
  status: "success";
  session_id?: string;
  prediction: PredictionResult;
  recommendations: string;
  response?: string;
  clinical_insights?: ClinicalInsights;
}

interface MatchedDoctor {
  doctor_id: string;
  name: string;
  specialization: string;
  city: string;
  state: string;
  experience_years: string;
  qualification: string;
  consultation_fee: string;
  match_score: number;
}

type TabType = "overview" | "insights" | "clara" | "doctors";

export default function AnalysisPage() {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [theme, setTheme] = useState("light");
  const [viewMode, setViewMode] = useState<"heatmap" | "segmentation" | "both">("both");
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const router = useRouter();
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [matchedDoctors, setMatchedDoctors] = useState<MatchedDoctor[]>([]);
  const [showDoctors, setShowDoctors] = useState(false);
  const [isRequestingConsultation, setIsRequestingConsultation] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [clinicalInsights, setClinicalInsights] = useState<ClinicalInsights | null>(null);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);
    document.documentElement.classList.toggle("dark", savedTheme === "dark");

    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    const storedUserDetails = localStorage.getItem("userDetails");
    const storedSessionId = localStorage.getItem("sessionId");

    if (storedUserDetails) {
      setUserDetails(JSON.parse(storedUserDetails));
    }

    if (storedSessionId) {
      setSessionId(storedSessionId);
      axios
        .get(`https://ensembrain-ai.onrender.com/result/${storedSessionId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          if (res.data.status === "success") {
            setResult(res.data);
            setClinicalInsights(res.data.clinical_insights);
            
            // Initialize Clara's chat with comprehensive initial message
            if (res.data.clinical_insights) {
              const initialMessage = generateClaraInitialMessage(res.data.clinical_insights, res.data.prediction);
              setChatHistory([
                { role: "assistant", content: initialMessage }
              ]);
            }
          }
        })
        .catch((err) => {
          console.error("Failed to fetch result:", err);
          setError("Could not load analysis. Please upload a new scan.");
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setError("No session found. Please upload an MRI scan first.");
      setLoading(false);
    }
  }, [router]);

  const generateClaraInitialMessage = (insights: ClinicalInsights, prediction: PredictionResult) => {
    const tumorType = prediction.predicted_class.replace(/_/g, " ").toUpperCase();
    const confidence = (prediction.confidence * 100).toFixed(1);
    
    let message = `👋 Hello! I'm Clara, your AI medical assistant. I've analyzed your MRI scan and here's what I found:\n\n`;
    
    message += `🧠 **Diagnosis:** ${tumorType}\n`;
    message += `📊 **Confidence Level:** ${confidence}%\n\n`;
    
    // Patient Explanation
    message += `📋 **What This Means:**\n${insights.patient_explanation.simple_explanation}\n\n`;
    message += `${insights.patient_explanation.what_it_means}\n\n`;
    
    // Growth Risk
    if (insights.growth_risk) {
      message += `⚠️ **Risk Assessment:** ${insights.growth_risk.risk_level}\n`;
      message += `${insights.growth_risk.base_assessment}\n`;
      if (insights.growth_risk.risk_factors.length > 0) {
        message += `\n**Key Factors:**\n`;
        insights.growth_risk.risk_factors.forEach(factor => {
          message += `• ${factor}\n`;
        });
      }
      message += `\n`;
    }
    
    // Affected Regions
    if (insights.affected_regions && insights.affected_regions.length > 0) {
      message += `🎯 **Affected Brain Regions:**\n`;
      insights.affected_regions.forEach(region => {
        message += `• ${region.region}: ${region.severity} severity (${region.confidence}% confidence)\n`;
      });
      message += `\n`;
    }
    
    // Symptoms
    if (insights.patient_explanation.possible_symptoms) {
      message += `🔍 **Possible Symptoms:**\n${insights.patient_explanation.possible_symptoms}\n\n`;
    }
    
    // Next Steps
    message += `✅ **Recommended Next Steps:**\n${insights.patient_explanation.next_steps}\n\n`;
    
    // Clinical Summary
    if (insights.clinical_summary) {
      message += `🏥 **Clinical Urgency:** ${insights.clinical_summary.urgency_level}\n`;
      message += `**Treatment:** ${insights.clinical_summary.recommendation.split('|')[0].trim()}\n\n`;
    }
    
    // Symptom Fusion Info
    if (insights.symptom_fusion?.enabled) {
      message += `💡 **Additional Analysis:**\n${insights.symptom_fusion.message || insights.symptom_fusion.fusion_explanation}\n\n`;
    } else {
      message += `ℹ️ **Note:** This analysis is based on MRI imaging only. Symptom correlation can provide additional insights.\n\n`;
    }
    
    // Reassurance
    message += `💙 ${insights.patient_explanation.reassurance}\n\n`;
    
    message += `Feel free to ask me any questions about your diagnosis, treatment options, or what to expect next!`;
    
    return message;
  };

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  const handleDownloadReport = async () => {
    if (!sessionId || !userDetails) {
      setReportError("Unable to generate report. Missing data.");
      return;
    }

    const patientEmail = 
      userDetails.email || 
      localStorage.getItem("patient_email") || 
      "patient_" + sessionId.slice(0, 8) + "@ensembrain.com";

    setIsGeneratingReport(true);
    setReportError(null);

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        "https://ensembrain-ai.onrender.com/generate-report",
        { session_id: sessionId, patient_email: patientEmail },
        { 
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          timeout: 60000
        }
      );

      if (response.data.status === "success") {
        const downloadUrl = `https://ensembrain-ai.onrender.com${response.data.download_url}`;
        window.open(downloadUrl, '_blank');
      }
    } catch (err: any) {
      console.error("Report error:", err);
      setReportError(err.response?.data?.detail || "Failed to generate report.");
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !sessionId) return;

    const newHistory = [...chatHistory, { role: "user" as const, content: chatInput }];
    setChatHistory(newHistory);
    setChatInput("");
    setIsTyping(true);

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post<ApiResponse>(
        "https://ensembrain-ai.onrender.com/chat",
        {
          message: chatInput,
          session_id: sessionId,
          conversation_history: newHistory,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.status === "success" && response.data.response) {
        const updatedHistory = [...newHistory, { role: "assistant" as const, content: response.data.response }];
        setChatHistory(updatedHistory);
      }
    } catch (err: any) {
      console.error("Chat API error:", err);
      setError("Failed to get response.");
    } finally {
      setIsTyping(false);
    }
  };

  const fetchMatchedDoctors = async () => {
    if (!userDetails || !result) return;

    try {
      const response = await axios.get("https://ensembrain-ai.onrender.com/doctors/match", {
        params: {
          tumor_type: result.prediction.predicted_class,
          location: userDetails.location,
          age: parseInt(userDetails.age),
          gender: userDetails.gender
        }
      });

      if (response.data.status === "success") {
        setMatchedDoctors(response.data.matched_doctors);
        setShowDoctors(true);
      }
    } catch (error) {
      console.error("Error fetching doctors:", error);
    }
  };

  const handleRequestConsultation = async (doctorId: string) => {
    if (!userDetails || !result || !sessionId) return;

    setIsRequestingConsultation(true);
    setSelectedDoctorId(doctorId);

    try {
      const response = await axios.post("https://ensembrain-ai.onrender.com/consultation/request", {
        doctor_id: doctorId,
        patient_name: userDetails.name,
        patient_email: userDetails.email || "patient@example.com",
        patient_age: parseInt(userDetails.age),
        patient_gender: userDetails.gender,
        patient_phone: userDetails.phone,
        tumor_type: result.prediction.predicted_class,
        confidence: result.prediction.confidence,
        session_id: sessionId,
        report_id: ""
      });

      if (response.data.status === "success") {
        alert(`Consultation requested with ${response.data.doctor_name}!`);
        localStorage.setItem("consultation_id", response.data.consultation_id);
        router.push(`/patient-chat/${response.data.consultation_id}`);
      }
    } catch (error: any) {
      console.error("Error requesting consultation:", error);
      alert(error.response?.data?.detail || "Failed to request consultation");
    } finally {
      setIsRequestingConsultation(false);
      setSelectedDoctorId(null);
    }
  };

  if (loading || !hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg font-medium text-gray-700 dark:text-gray-300">Loading Analysis...</p>
        </div>
      </div>
    );
  }

  if (!result || !userDetails) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-xl">
          <Brain className="h-16 w-16 text-blue-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2 text-gray-800 dark:text-white">No Analysis Data</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Upload an MRI scan to get started.</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Upload
          </button>
          {error && <p className="text-red-500 mt-4 text-sm">{error}</p>}
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "overview" as TabType, label: "Overview & Results", icon: FileText },
    { id: "insights" as TabType, label: "Clinical Insights", icon: Activity },
    { id: "clara" as TabType, label: "Chat with Clara", icon: MessageSquare },
    { id: "doctors" as TabType, label: "Find Doctors", icon: Stethoscope },
  ];

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel.toLowerCase()) {
      case "critical":
      case "high":
        return "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20";
      case "moderate":
        return "text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20";
      case "low":
        return "text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20";
      default:
        return "text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/20";
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="fixed top-0 inset-x-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700">
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              EnsemBrain
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:opacity-90"
            >
              Logout
            </button>
          </div>
        </nav>

        {/* Tab Navigation */}
        <div className="border-t border-gray-200 dark:border-gray-700">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-1 overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-6 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                      activeTab === tab.id
                        ? "border-blue-600 text-blue-600 dark:text-blue-400"
                        : "border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                    }`}
                  >
                    <Icon size={18} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow pt-32 pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Tab 1: Overview & Results */}
          {activeTab === "overview" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* User Details */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Patient Information
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Name</p>
                    <p className="font-semibold text-gray-800 dark:text-white">{userDetails.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Age</p>
                    <p className="font-semibold text-gray-800 dark:text-white">{userDetails.age}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Gender</p>
                    <p className="font-semibold text-gray-800 dark:text-white">{userDetails.gender}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Phone</p>
                    <p className="font-semibold text-gray-800 dark:text-white">{userDetails.phone}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Location</p>
                    <p className="font-semibold text-gray-800 dark:text-white">{userDetails.location}</p>
                  </div>
                </div>
              </div>

              {/* Prediction Results */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  AI Prediction Results
                </h2>

                <div className="grid md:grid-cols-2 gap-8">
                  {/* Left: Prediction Details */}
                  <div className="space-y-6">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Detected Tumor Type</p>
                      <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        {result.prediction.predicted_class.replace(/_/g, " ").toUpperCase()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Confidence Level</p>
                      <div className="flex items-end gap-2">
                        <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                          {(result.prediction.confidence * 100).toFixed(1)}%
                        </p>
                        <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-4 mb-2">
                          <div
                            className="bg-gradient-to-r from-green-500 to-blue-500 h-4 rounded-full transition-all"
                            style={{ width: `${result.prediction.confidence * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Visualizations */}
                  <div>
                    <div className="flex justify-center gap-2 mb-4">
                      <button
                        onClick={() => setViewMode("heatmap")}
                        className={`px-4 py-2 rounded-lg text-sm font-medium ${
                          viewMode === "heatmap"
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        Grad-CAM
                      </button>
                      <button
                        onClick={() => setViewMode("segmentation")}
                        className={`px-4 py-2 rounded-lg text-sm font-medium ${
                          viewMode === "segmentation"
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        Segmentation
                      </button>
                      <button
                        onClick={() => setViewMode("both")}
                        className={`px-4 py-2 rounded-lg text-sm font-medium ${
                          viewMode === "both"
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        Both
                      </button>
                    </div>

                    <div className={`grid ${viewMode === "both" ? "grid-cols-2 gap-4" : "grid-cols-1"}`}>
                      {(viewMode === "heatmap" || viewMode === "both") && result.prediction.heatmap && (
                        <div>
                          <img
                            src={result.prediction.heatmap}
                            alt="Grad-CAM"
                            className="w-full h-auto rounded-lg shadow-md border-2 border-blue-200 dark:border-blue-800"
                          />
                          {viewMode === "both" && (
                            <p className="text-center text-xs text-gray-600 dark:text-gray-400 mt-2">Grad-CAM</p>
                          )}
                        </div>
                      )}
                      {(viewMode === "segmentation" || viewMode === "both") && result.prediction.segmentation && (
                        <div>
                          <img
                            src={result.prediction.segmentation}
                            alt="Segmentation"
                            className="w-full h-auto rounded-lg shadow-md border-2 border-purple-200 dark:border-purple-800"
                          />
                          {viewMode === "both" && (
                            <p className="text-center text-xs text-gray-600 dark:text-gray-400 mt-2">Segmentation</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Tab 2: Clinical Insights */}
          {activeTab === "insights" && clinicalInsights && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Clinical Insights & Report
                  </h2>
                  <button
                    onClick={handleDownloadReport}
                    disabled={isGeneratingReport}
                    className="flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:opacity-90 disabled:opacity-50"
                  >
                    {isGeneratingReport ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Download size={20} />
                        <span>Download Report</span>
                      </>
                    )}
                  </button>
                </div>

                {reportError && (
                  <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300">
                    {reportError}
                  </div>
                )}

                {/* Diagnosis Summary */}
                <div className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border-l-4 border-blue-600">
                  <h3 className="text-xl font-bold mb-3 text-gray-800 dark:text-white flex items-center gap-2">
                    <Brain className="text-blue-600" />
                    Diagnosis Summary
                  </h3>
                  <p className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
                    {result.prediction.predicted_class.replace(/_/g, " ").toUpperCase()}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    {clinicalInsights.patient_explanation.simple_explanation}
                  </p>
                  <div className="mt-4 flex items-center gap-4">
                    <div className={`px-4 py-2 rounded-lg font-semibold ${getRiskColor(clinicalInsights.growth_risk.risk_level)}`}>
                      Risk: {clinicalInsights.growth_risk.risk_level}
                    </div>
                    <div className="px-4 py-2 rounded-lg font-semibold bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                      Confidence: {(result.prediction.confidence * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>

                {/* What It Means */}
                <div className="mb-6 p-6 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-bold mb-3 text-gray-800 dark:text-white flex items-center gap-2">
                    <Info className="text-blue-600" />
                    What This Means
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                    {clinicalInsights.patient_explanation.what_it_means}
                  </p>
                </div>

                {/* Growth Risk Assessment */}
                <div className="mb-6 p-6 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white flex items-center gap-2">
                    <AlertCircle className="text-orange-600" />
                    Growth Risk Assessment
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Risk Score:</span>
                      <span className="font-bold text-lg text-gray-800 dark:text-white">
                        {clinicalInsights.growth_risk.risk_score.toFixed(1)}/100
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full transition-all ${
                          clinicalInsights.growth_risk.risk_level === "Critical" || clinicalInsights.growth_risk.risk_level === "High"
                            ? "bg-red-500"
                            : clinicalInsights.growth_risk.risk_level === "Moderate"
                            ? "bg-yellow-500"
                            : "bg-green-500"
                        }`}
                        style={{ width: `${clinicalInsights.growth_risk.risk_score}%` }}
                      ></div>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 mt-3">
                      <strong>Assessment:</strong> {clinicalInsights.growth_risk.base_assessment}
                    </p>
                    {clinicalInsights.growth_risk.risk_factors.length > 0 && (
                      <div className="mt-4">
                        <p className="font-semibold text-gray-800 dark:text-white mb-2">Key Risk Factors:</p>
                        <ul className="space-y-2">
                          {clinicalInsights.growth_risk.risk_factors.map((factor, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                              <span className="text-orange-600 mt-1">•</span>
                              <span>{factor}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                {/* Affected Brain Regions */}
                {clinicalInsights.affected_regions && clinicalInsights.affected_regions.length > 0 && (
                  <div className="mb-6 p-6 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white">
                      🎯 Affected Brain Regions
                    </h3>
                    <div className="space-y-3">
                      {clinicalInsights.affected_regions.map((region, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                          <div>
                            <p className="font-semibold text-gray-800 dark:text-white">{region.region}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Confidence: {region.confidence}%</p>
                          </div>
                          <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                            region.severity === "High"
                              ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                              : region.severity === "Moderate"
                              ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
                              : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                          }`}>
                            {region.severity} Severity
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Possible Symptoms */}
                <div className="mb-6 p-6 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white">
                    🔍 Possible Symptoms
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                    {clinicalInsights.patient_explanation.possible_symptoms}
                  </p>
                  {clinicalInsights.tumor_characteristics.symptoms.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">
                      {clinicalInsights.tumor_characteristics.symptoms.map((symptom, idx) => (
                        <div key={idx} className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <CheckCircle size={16} className="text-blue-600 flex-shrink-0" />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{symptom}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Clinical Summary (For Doctors) */}
                <div className="mb-6 p-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg border-l-4 border-purple-600">
                  <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white">
                    🏥 Clinical Summary
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">Clinical Impression:</p>
                      <p className="text-gray-800 dark:text-gray-200">{clinicalInsights.clinical_summary.clinical_impression}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">Urgency Level:</p>
                      <p className="text-gray-800 dark:text-gray-200 font-medium">{clinicalInsights.clinical_summary.urgency_level}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Recommendations:</p>
                      <div className="space-y-2">
                        {clinicalInsights.clinical_summary.recommendation.split('|').map((rec, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <CheckCircle size={16} className="text-green-600 mt-1 flex-shrink-0" />
                            <p className="text-gray-700 dark:text-gray-300">{rec.trim()}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    {clinicalInsights.clinical_summary.differential_diagnosis.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Differential Diagnosis:</p>
                        <div className="flex flex-wrap gap-2">
                          {clinicalInsights.clinical_summary.differential_diagnosis.map((diagnosis, idx) => (
                            <span key={idx} className="px-3 py-1 bg-white dark:bg-gray-800 border border-purple-200 dark:border-purple-800 rounded-full text-sm text-gray-700 dark:text-gray-300">
                              {diagnosis}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {clinicalInsights.clinical_summary.next_steps.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Prognosis Factors:</p>
                        <div className="flex flex-wrap gap-2">
                          {clinicalInsights.clinical_summary.next_steps.map((step, idx) => (
                            <span key={idx} className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-full text-sm">
                              {step}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Next Steps */}
                <div className="mb-6 p-6 bg-green-50 dark:bg-green-900/20 rounded-lg border-l-4 border-green-600">
                  <h3 className="text-lg font-bold mb-3 text-gray-800 dark:text-white flex items-center gap-2">
                    <CheckCircle className="text-green-600" />
                    Recommended Next Steps
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                    {clinicalInsights.patient_explanation.next_steps}
                  </p>
                  <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded-lg">
                    <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Treatment Urgency:</p>
                    <p className="text-gray-800 dark:text-gray-200">{clinicalInsights.tumor_characteristics.treatment_urgency}</p>
                  </div>
                </div>

                {/* Symptom Fusion Info */}
                {clinicalInsights.symptom_fusion && (
                  <div className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <h3 className="text-lg font-bold mb-3 text-gray-800 dark:text-white">
                      💡 Analysis Method
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300">
                      {clinicalInsights.symptom_fusion.enabled 
                        ? (clinicalInsights.symptom_fusion.fusion_explanation || clinicalInsights.symptom_fusion.message)
                        : "This analysis is based on MRI imaging only. Providing symptom information can enhance diagnostic accuracy."}
                    </p>
                  </div>
                )}

                {/* Reassurance */}
                <div className="mt-6 p-6 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-lg">
                  <p className="text-center text-gray-700 dark:text-gray-300 font-medium">
                    💙 {clinicalInsights.patient_explanation.reassurance}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Tab 3: Chat with Clara */}
          {activeTab === "clara" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
                  <MessageSquare size={24} />
                  Chat with Clara - Your AI Medical Assistant
                </h2>

                <div
                  ref={chatContainerRef}
                  className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 h-[500px] overflow-y-auto mb-4"
                >
                  {chatHistory.length > 0 ? (
                    <div className="space-y-4">
                      {chatHistory.map((message, index) => (
                        <div
                          key={index}
                          className={`p-4 rounded-lg ${
                            message.role === "user"
                              ? "bg-blue-100 dark:bg-blue-900/30 ml-8"
                              : "bg-gray-200 dark:bg-gray-700 mr-8"
                          }`}
                        >
                          <p className="text-sm font-semibold mb-2 text-gray-800 dark:text-white flex items-center gap-2">
                            {message.role === "user" ? (
                              <>
                                <User size={16} />
                                You
                              </>
                            ) : (
                              <>
                                <Brain size={16} className="text-blue-600" />
                                Clara
                              </>
                            )}
                          </p>
                          <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                            {message.content}
                          </p>
                        </div>
                      ))}
                      {isTyping && (
                        <div className="flex items-center gap-2 p-4 bg-gray-200 dark:bg-gray-700 rounded-lg mr-8">
                          <Brain size={16} className="text-blue-600" />
                          <div className="flex space-x-2">
                            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <Brain size={48} className="text-gray-400 mb-4" />
                      <p className="text-gray-500 dark:text-gray-400 italic">
                        Start a conversation with Clara...
                      </p>
                    </div>
                  )}
                </div>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-red-700 dark:text-red-300 text-sm">
                    {error}
                  </div>
                )}

                <form onSubmit={handleChatSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask Clara anything about your diagnosis..."
                    className="flex-1 p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                  <button
                    type="submit"
                    disabled={isTyping || !chatInput.trim()}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition-all"
                  >
                    <ChevronRight size={20} />
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {/* Tab 4: Find Doctors */}
          {activeTab === "doctors" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
                  <Stethoscope size={24} />
                  Get Expert Medical Consultation
                </h2>

                {!showDoctors ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Stethoscope size={40} className="text-blue-600" />
                    </div>
                    <h3 className="text-xl font-semibold mb-3 text-gray-800 dark:text-white">
                      Find Matched Specialists
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                      Get matched with top specialists based on your diagnosis, location, and medical profile.
                    </p>
                    <button
                      onClick={fetchMatchedDoctors}
                      className="px-8 py-4 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium text-lg hover:opacity-90 transition-all shadow-lg"
                    >
                      Find Matched Doctors
                    </button>
                  </div>
                ) : matchedDoctors.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-600 dark:text-gray-400">No doctors found. Try expanding your search.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {matchedDoctors.map((doctor, idx) => (
                      <motion.div
                        key={doctor.doctor_id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:shadow-xl transition-all"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                          <div className="flex-1">
                            <div className="flex items-start gap-4 mb-4">
                              <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 rounded-full flex items-center justify-center flex-shrink-0">
                                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                                    Dr. {doctor.name}
                                  </h3>
                                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                                    {doctor.match_score}% Match
                                  </span>
                                </div>
                                <p className="text-blue-600 dark:text-blue-400 font-medium mb-3">
                                  {doctor.specialization}
                                </p>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                  <div>
                                    <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Experience</p>
                                    <p className="font-semibold text-gray-800 dark:text-white">{doctor.experience_years} years</p>
                                  </div>
                                  <div>
                                    <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Qualification</p>
                                    <p className="font-semibold text-gray-800 dark:text-white">{doctor.qualification}</p>
                                  </div>
                                  <div>
                                    <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Location</p>
                                    <p className="font-semibold text-gray-800 dark:text-white">{doctor.city}, {doctor.state}</p>
                                  </div>
                                  <div>
                                    <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Fee (after 72h)</p>
                                    <p className="font-semibold text-gray-800 dark:text-white">₹{doctor.consultation_fee}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col gap-3">
                            <button
                              onClick={() => handleRequestConsultation(doctor.doctor_id)}
                              disabled={isRequestingConsultation && selectedDoctorId === doctor.doctor_id}
                              className="px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium hover:opacity-90 disabled:opacity-50 transition-all whitespace-nowrap"
                            >
                              {isRequestingConsultation && selectedDoctorId === doctor.doctor_id ? (
                                <span className="flex items-center gap-2">
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                  Requesting...
                                </span>
                              ) : (
                                "Request Consultation"
                              )}
                            </button>
                            <p className="text-xs text-center text-green-600 dark:text-green-400 font-semibold">
                              ✓ Free for 72 hours
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
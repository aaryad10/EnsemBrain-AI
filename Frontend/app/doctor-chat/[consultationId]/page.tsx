// "use client";

// import { useState, useEffect, useRef } from "react";
// import { useRouter, useParams } from "next/navigation";
// import axios from "axios";
// import { BrainCircuit, ArrowLeft, Send, Clock, AlertCircle, User, FileText } from "lucide-react";
// import { motion } from "framer-motion";
// import { Activity, X } from "lucide-react";

// interface Message {
//   message_id: string;
//   consultation_id: string;
//   sender_type: string;
//   sender_id: string;
//   message: string;
//   timestamp: string;
//   read: string;
// }

// interface ConsultationDetails {
//   consultation_id: string;
//   patient_name: string;
//   patient_email: string;
//   patient_age: string;
//   patient_gender: string;
//   patient_phone: string;
//   tumor_type: string;
//   confidence: string;
//   report_id: string;
//   free_until: string;
//   is_paid: string;
//   status: string;
// }

// interface ClinicalInsights {
//   affected_regions: Array<{ region: string; confidence: number; severity: string }>;
//   growth_risk: { risk_level: string; risk_score: number; risk_factors: string[] };
//   tumor_characteristics: any;
//   clinical_summary: { clinical_impression: string; recommendation: string };
// }

// export default function DoctorChatPage() {
//   const params = useParams();
//   const consultationId = params.consultationId as string;
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [newMessage, setNewMessage] = useState("");
//   const [consultation, setConsultation] = useState<ConsultationDetails | null>(null);
//   const [isSending, setIsSending] = useState(false);
//   const [isLoading, setIsLoading] = useState(true);
//   const [timeRemaining, setTimeRemaining] = useState("");
//   const messagesEndRef = useRef<HTMLDivElement>(null);
//   const router = useRouter();
//   const [clinicalInsights, setClinicalInsights] = useState<ClinicalInsights | null>(null);
//   const [showClinicalPanel, setShowClinicalPanel] = useState(false);

//   useEffect(() => {
//     const token = localStorage.getItem("token");
//     const role = localStorage.getItem("role");

//     if (!token || role !== "doctor") {
//       router.push("/doctor-login");
//       return;
//     }

//     fetchConsultationDetails();
//     fetchMessages();

//     // Poll for new messages every 5 seconds
//     const interval = setInterval(fetchMessages, 5000);
//     return () => clearInterval(interval);
//   }, [consultationId, router]);

//   useEffect(() => {
//     scrollToBottom();
//   }, [messages]);

//   useEffect(() => {
//     if (consultation) {
//       const updateTimer = () => {
//         const now = new Date();
//         const freeUntil = new Date(consultation.free_until);
//         const diff = freeUntil.getTime() - now.getTime();

//         if (diff <= 0) {
//           setTimeRemaining("Free period expired");
//         } else {
//           const hours = Math.floor(diff / (1000 * 60 * 60));
//           const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
//           setTimeRemaining(`${hours}h ${minutes}m remaining`);
//         }
//       };

//       updateTimer();
//       const interval = setInterval(updateTimer, 60000); // Update every minute
//       return () => clearInterval(interval);
//     }
//   }, [consultation]);

//   const fetchConsultationDetails = async () => {
//     try {
//       const response = await axios.get(`https://ensembrain-ai.onrender.com/consultation/${consultationId}`);
//       if (response.data.status === "success") {
//         setConsultation(response.data.consultation);
//         setClinicalInsights(response.data.clinical_insights);  // ADD THIS
//       }
//     } catch (error) {
//       console.error("Error fetching consultation:", error);
//     }
//   };

//   const fetchMessages = async () => {
//     try {
//       const response = await axios.get(`https://ensembrain-ai.onrender.com/messages/${consultationId}`, {
//         params: { user_type: "doctor" }
//       });
//       if (response.data.status === "success") {
//         setMessages(response.data.messages);
//       }
//     } catch (error) {
//       console.error("Error fetching messages:", error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleSendMessage = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!newMessage.trim()) return;

//     setIsSending(true);
//     const doctorId = localStorage.getItem("doctor_id");

//     try {
//       const response = await axios.post("https://ensembrain-ai.onrender.com/message/send", {
//         consultation_id: consultationId,
//         sender_type: "doctor",
//         sender_id: doctorId,
//         message: newMessage.trim()
//       });

//       if (response.data.status === "success") {
//         setNewMessage("");
//         fetchMessages();
//       }
//     } catch (error: any) {
//       if (error.response?.status === 403) {
//         alert("Free period expired. Patient needs to complete payment.");
//       } else {
//         alert("Failed to send message. Please try again.");
//       }
//     } finally {
//       setIsSending(false);
//     }
//   };

//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };

//   const formatTimestamp = (timestamp: string) => {
//     const date = new Date(timestamp);
//     return date.toLocaleString('en-US', {
//       month: 'short',
//       day: 'numeric',
//       hour: '2-digit',
//       minute: '2-digit'
//     });
//   };

//   if (isLoading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
//         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
//       </div>
//     );
//   }

//   return (
//   <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 font-poppins">
//     {/* Header */}
//     {/* Header */}
// <header className="glass-header fixed top-0 inset-x-0 z-50">
//   <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
//     <div className="flex items-center gap-4">
//       <button
//         onClick={() => router.push("/doctor-dashboard")}
//         className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
//       >
//         <ArrowLeft className="w-6 h-6 text-gray-800 dark:text-white" />
//       </button>
//       <div className="flex items-center gap-2">
//         <div className="w-10 h-10 rounded-xl brand-gradient-bg flex items-center justify-center">
//           <BrainCircuit className="w-6 h-6 text-white" />
//         </div>
//         <div>
//           <p className="text-sm font-semibold text-gray-800 dark:text-white">
//             {consultation?.patient_name}
//           </p>
//           <p className="text-xs text-gray-600 dark:text-gray-400">
//             {consultation?.patient_age} years • {consultation?.tumor_type.replace("_", " ")}
//           </p>
//         </div>
//       </div>
//     </div>

//     {/* RIGHT SIDE BUTTONS - ALWAYS VISIBLE */}
//     <div className="flex items-center gap-3">
//       {/* View Report Button */}
//       <button
//         onClick={() => {
//           if (consultation?.report_id) {
//             window.open(`https://ensembrain-ai.onrender.com/download-report/${consultation.report_id}`, '_blank');
//           } else {
//             alert("Report not available for this consultation");
//           }
//         }}
//         disabled={!consultation?.report_id}
//         className="px-4 py-2 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50 dark:border-gray-700 dark:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
//       >
//         <FileText size={18} />
//         <span className="hidden sm:inline">View Report</span>
//       </button>

//       {/* Clinical Analysis Button */}
//       <button
//         onClick={() => setShowClinicalPanel(true)}
//         className="px-4 py-2 rounded-lg text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:opacity-95 flex items-center gap-2 transition-all"
//       >
//         <Activity size={18} />
//         <span className="hidden sm:inline">Clinical Analysis</span>
//       </button>
//     </div>
//   </nav>
// </header>

//     {/* Main Content */}
//     <main className="pt-16 h-screen flex flex-col">
//       <div className="flex-1 overflow-hidden flex">
//         {/* Chat Area */}
//         <div className="flex-1 flex flex-col">
//           {/* Timer Banner */}
//           <div className={`px-4 py-3 ${
//             timeRemaining.includes("expired") 
//               ? "bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800" 
//               : "bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800"
//           }`}>
//             <div className="max-w-7xl mx-auto flex items-center justify-between">
//               <div className="flex items-center gap-2">
//                 {timeRemaining.includes("expired") ? (
//                   <AlertCircle className="w-5 h-5 text-red-600" />
//                 ) : (
//                   <Clock className="w-5 h-5 text-blue-600" />
//                 )}
//                 <span className={`text-sm font-medium ${
//                   timeRemaining.includes("expired") 
//                     ? "text-red-600 dark:text-red-400" 
//                     : "text-blue-600 dark:text-blue-400"
//                 }`}>
//                   Free Consultation: {timeRemaining}
//                 </span>
//               </div>
//               {consultation?.is_paid === "True" && (
//                 <span className="text-sm font-medium text-green-600 dark:text-green-400">
//                   ✓ Paid Consultation
//                 </span>
//               )}
//             </div>
//           </div>

//           {/* Messages */}
//           <div className="flex-1 overflow-y-auto px-4 py-6">
//             <div className="max-w-4xl mx-auto space-y-4">
//               {messages.length === 0 ? (
//                 <div className="text-center py-12">
//                   <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
//                   <p className="text-gray-600 dark:text-gray-400">No messages yet</p>
//                   <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
//                     Start the conversation with your patient
//                   </p>
//                 </div>
//               ) : (
//                 messages.map((message) => (
//                   <motion.div
//                     key={message.message_id}
//                     initial={{ opacity: 0, y: 10 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     className={`flex ${message.sender_type === "doctor" ? "justify-end" : "justify-start"}`}
//                   >
//                     <div className={`max-w-[70%] ${
//                       message.sender_type === "doctor"
//                         ? "bg-blue-600 text-white rounded-tl-2xl rounded-tr-2xl rounded-bl-2xl"
//                         : "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-white rounded-tl-2xl rounded-tr-2xl rounded-br-2xl"
//                     } p-4 shadow-md`}>
//                       <p className="text-sm whitespace-pre-wrap">{message.message}</p>
//                       <p className={`text-xs mt-2 ${
//                         message.sender_type === "doctor" 
//                           ? "text-blue-100" 
//                           : "text-gray-500 dark:text-gray-400"
//                       }`}>
//                         {formatTimestamp(message.timestamp)}
//                       </p>
//                     </div>
//                   </motion.div>
//                 ))
//               )}
//               <div ref={messagesEndRef} />
//             </div>
//           </div>

//           {/* Message Input */}
//           <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-4">
//             <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto">
//               <div className="flex gap-2">
//                 <input
//                   type="text"
//                   value={newMessage}
//                   onChange={(e) => setNewMessage(e.target.value)}
//                   placeholder="Type your message..."
//                   className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:text-white"
//                   disabled={isSending}
//                 />
//                 <button
//                   type="submit"
//                   disabled={isSending || !newMessage.trim()}
//                   className="px-6 py-3 rounded-lg text-white brand-gradient-bg hover:opacity-95 disabled:opacity-50 transition-all flex items-center gap-2"
//                 >
//                   <Send size={20} />
//                   <span className="hidden md:inline">Send</span>
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>

//         {/* Patient Info Sidebar (Desktop) */}
//         <div className="hidden lg:block w-80 border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-y-auto">
//           <div className="p-6 space-y-6">
//             <div>
//               <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Patient Information</h3>
//               <div className="space-y-3 text-sm">
//                 <div>
//                   <p className="text-gray-600 dark:text-gray-400">Name</p>
//                   <p className="font-medium text-gray-800 dark:text-white">{consultation?.patient_name}</p>
//                 </div>
//                 <div>
//                   <p className="text-gray-600 dark:text-gray-400">Age</p>
//                   <p className="font-medium text-gray-800 dark:text-white">{consultation?.patient_age} years</p>
//                 </div>
//                 <div>
//                   <p className="text-gray-600 dark:text-gray-400">Gender</p>
//                   <p className="font-medium text-gray-800 dark:text-white">{consultation?.patient_gender}</p>
//                 </div>
//                 <div>
//                   <p className="text-gray-600 dark:text-gray-400">Phone</p>
//                   <p className="font-medium text-gray-800 dark:text-white">{consultation?.patient_phone}</p>
//                 </div>
//                 <div>
//                   <p className="text-gray-600 dark:text-gray-400">Email</p>
//                   <p className="font-medium text-gray-800 dark:text-white break-all">{consultation?.patient_email}</p>
//                 </div>
//               </div>
//             </div>

//             <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
//               <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Diagnosis</h3>
//               <div className="space-y-3 text-sm">
//                 <div>
//                   <p className="text-gray-600 dark:text-gray-400">Tumor Type</p>
//                   <p className="font-medium text-gray-800 dark:text-white capitalize">
//                     {consultation?.tumor_type.replace("_", " ")}
//                   </p>
//                 </div>
//                 <div>
//                   <p className="text-gray-600 dark:text-gray-400">Confidence</p>
//                   <p className="font-medium text-gray-800 dark:text-white">
//                     {consultation ? (parseFloat(consultation.confidence) * 100).toFixed(1) : 0}%
//                   </p>
//                 </div>
//                 <div>
//                   <p className="text-gray-600 dark:text-gray-400">Status</p>
//                   <p className="font-medium text-gray-800 dark:text-white capitalize">{consultation?.status}</p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </main>

//     {/* Clinical Insights Panel */}
//     {showClinicalPanel && clinicalInsights && (
//       <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
//         <motion.div
//           initial={{ opacity: 0, scale: 0.95 }}
//           animate={{ opacity: 1, scale: 1 }}
//           className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
//         >
//           <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
//             <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
//               Clinical Analysis - {consultation?.patient_name}
//             </h2>
//             <button
//               onClick={() => setShowClinicalPanel(false)}
//               className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
//             >
//               <X size={24} />
//             </button>
//           </div>

//           <div className="p-6 space-y-6">
//             {/* Diagnosis Summary */}
//             <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-l-4 border-blue-600">
//               <h3 className="font-semibold text-lg mb-2 text-gray-800 dark:text-white">Diagnosis</h3>
//               <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-2">
//                 {consultation?.tumor_type.replace(/_/g, ' ').toUpperCase()}
//               </p>
//               <p className="text-sm text-gray-600 dark:text-gray-400">
//                 Confidence: {consultation ? (parseFloat(consultation.confidence) * 100).toFixed(1) : 0}%
//               </p>
//             </div>

//             {/* Affected Regions */}
//             {clinicalInsights.affected_regions && clinicalInsights.affected_regions.length > 0 && (
//               <div>
//                 <h3 className="font-semibold text-lg mb-3 text-gray-800 dark:text-white">Affected Brain Regions</h3>
//                 <div className="space-y-2">
//                   {clinicalInsights.affected_regions.map((region, idx) => (
//                     <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
//                       <span className="font-medium text-gray-800 dark:text-white">{region.region}</span>
//                       <div className="flex items-center gap-3">
//                         <span className={`px-2 py-1 rounded text-xs font-bold ${
//                           region.severity === 'High' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
//                           region.severity === 'Moderate' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
//                           'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
//                         }`}>
//                           {region.severity}
//                         </span>
//                         <span className="text-sm font-semibold">{region.confidence}%</span>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Growth Risk */}
//             {clinicalInsights.growth_risk && (
//               <div>
//                 <h3 className="font-semibold text-lg mb-3 text-gray-800 dark:text-white">Growth Risk Assessment</h3>
//                 <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
//                   <div className="flex items-center justify-between mb-3">
//                     <span className="text-gray-600 dark:text-gray-400">Risk Level:</span>
//                     <span className={`font-bold text-lg ${
//                       clinicalInsights.growth_risk.risk_level === 'Critical' || clinicalInsights.growth_risk.risk_level === 'High' ? 'text-red-600' :
//                       clinicalInsights.growth_risk.risk_level === 'Moderate' ? 'text-yellow-600' : 'text-green-600'
//                     }`}>
//                       {clinicalInsights.growth_risk.risk_level} ({clinicalInsights.growth_risk.risk_score}/100)
//                     </span>
//                   </div>
//                   {clinicalInsights.growth_risk.risk_factors?.length > 0 && (
//                     <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
//                       {clinicalInsights.growth_risk.risk_factors.map((factor, idx) => (
//                         <li key={idx} className="flex items-start gap-2">
//                           <span className="text-orange-600 mt-1">•</span>
//                           <span>{factor}</span>
//                         </li>
//                       ))}
//                     </ul>
//                   )}
//                 </div>
//               </div>
//             )}

//             {/* Clinical Summary */}
//             {clinicalInsights.clinical_summary && (
//               <div>
//                 <h3 className="font-semibold text-lg mb-3 text-gray-800 dark:text-white">Clinical Summary</h3>
//                 <div className="space-y-3">
//                   <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
//                     <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Clinical Impression:</p>
//                     <p className="text-gray-800 dark:text-gray-200">{clinicalInsights.clinical_summary.clinical_impression}</p>
//                   </div>
//                   <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
//                     <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Recommendations:</p>
//                     <p className="text-gray-800 dark:text-gray-200">{clinicalInsights.clinical_summary.recommendation}</p>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Download Report Button */}
//             {consultation?.report_id && (
//               <button
//                 onClick={() => window.open(`https://ensembrain-ai.onrender.com/download-report/${consultation.report_id}`, '_blank')}
//                 className="w-full py-3 px-4 rounded-lg text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-95 flex items-center justify-center gap-2"
//               >
//                 <FileText size={20} />
//                 Download Full Medical Report (PDF)
//               </button>
//             )}
//           </div>
//         </motion.div>
//       </div>
//     )}
//   </div>
// );
// }


"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import axios from "axios";
import { BrainCircuit, ArrowLeft, Send, Clock, AlertCircle, User, FileText, Activity, X } from "lucide-react";
import { motion } from "framer-motion";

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
  patient_email: string;
  patient_age: string;
  patient_gender: string;
  patient_phone: string;
  tumor_type: string;
  confidence: string;
  report_id: string;
  free_until: string;
  is_paid: string;
  status: string;
}

interface ClinicalInsights {
  affected_regions: Array<{
    region: string;
    confidence: number;
    severity: string;
  }>;
  growth_risk: {
    risk_level: string;
    risk_score: number;
    risk_factors: string[];
    base_assessment: string;
  };
  tumor_characteristics: any;
  clinical_summary: {
    clinical_impression: string;
    recommendation: string;
    differential_diagnosis: string[];
    next_steps: string[];
    urgency_level: string;
  };
  patient_explanation: {
    simple_explanation: string;
    what_it_means: string;
    possible_symptoms: string;
    next_steps: string;
    reassurance: string;
  };
}

export default function DoctorChatPage() {
  const params = useParams();
  const consultationId = params.consultationId as string;
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [consultation, setConsultation] = useState<ConsultationDetails | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [clinicalInsights, setClinicalInsights] = useState<ClinicalInsights | null>(null);
  const [showClinicalPanel, setShowClinicalPanel] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token || role !== "doctor") {
      router.push("/doctor-login");
      return;
    }

    fetchConsultationDetails();
    fetchMessages();

    const interval = setInterval(fetchMessages, 5000);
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
          setTimeRemaining(`${hours}h ${minutes}m remaining`);
        }
      };

      updateTimer();
      const interval = setInterval(updateTimer, 60000);
      return () => clearInterval(interval);
    }
  }, [consultation]);

  const fetchConsultationDetails = async () => {
    try {
      const response = await axios.get(`https://ensembrain-ai.onrender.com/consultation/${consultationId}`);
      console.log("📋 Consultation response:", response.data);
      
      if (response.data.status === "success") {
        setConsultation(response.data.consultation);
        setClinicalInsights(response.data.clinical_insights);
        console.log("✅ Clinical Insights:", response.data.clinical_insights);
      }
    } catch (error) {
      console.error("Error fetching consultation:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`https://ensembrain-ai.onrender.com/messages/${consultationId}`, {
        params: { user_type: "doctor" }
      });
      if (response.data.status === "success") {
        setMessages(response.data.messages);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setIsSending(true);
    const doctorId = localStorage.getItem("doctor_id");

    try {
      const response = await axios.post("https://ensembrain-ai.onrender.com/message/send", {
        consultation_id: consultationId,
        sender_type: "doctor",
        sender_id: doctorId,
        message: newMessage.trim()
      });

      if (response.data.status === "success") {
        setNewMessage("");
        fetchMessages();
      }
    } catch (error: any) {
      if (error.response?.status === 403) {
        alert("Free period expired. Patient needs to complete payment.");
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
              onClick={() => router.push("/doctor-dashboard")}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-800 dark:text-white" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl brand-gradient-bg flex items-center justify-center">
                <BrainCircuit className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800 dark:text-white">
                  {consultation?.patient_name}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {consultation?.patient_age} years • {consultation?.tumor_type.replace("_", " ")}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            {/* View Report Button */}
            <button
              onClick={() => {
                if (consultation?.report_id) {
                  window.open(`https://ensembrain-ai.onrender.com/download-report/${consultation.report_id}`, '_blank');
                } else {
                  alert("Report not available for this consultation");
                }
              }}
              disabled={!consultation?.report_id}
              className="px-4 py-2 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50 dark:border-gray-700 dark:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
            >
              <FileText size={18} />
              <span className="hidden sm:inline">View Report</span>
            </button>

            {/* Clinical Analysis Button */}
            <button
              onClick={() => {
                console.log("🔘 Button clicked!");
                console.log("📊 Panel state before:", showClinicalPanel);
                console.log("🧠 Clinical data:", clinicalInsights);
                setShowClinicalPanel(true);
              }}
              className="px-4 py-2 rounded-lg text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:opacity-95 flex items-center gap-2 transition-all"
            >
              <Activity size={18} />
              <span className="hidden sm:inline">Clinical Analysis</span>
            </button>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="pt-16 h-screen flex flex-col">
        <div className="flex-1 overflow-hidden flex">
          {/* Chat Area */}
          <div className="flex-1 flex flex-col">
            {/* Timer Banner */}
            <div className={`px-4 py-3 ${
              timeRemaining.includes("expired") 
                ? "bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800" 
                : "bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800"
            }`}>
              <div className="max-w-7xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {timeRemaining.includes("expired") ? (
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  ) : (
                    <Clock className="w-5 h-5 text-blue-600" />
                  )}
                  <span className={`text-sm font-medium ${
                    timeRemaining.includes("expired") 
                      ? "text-red-600 dark:text-red-400" 
                      : "text-blue-600 dark:text-blue-400"
                  }`}>
                    Free Consultation: {timeRemaining}
                  </span>
                </div>
                {consultation?.is_paid === "True" && (
                  <span className="text-sm font-medium text-green-600 dark:text-green-400">
                    ✓ Paid Consultation
                  </span>
                )}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-6">
              <div className="max-w-4xl mx-auto space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center py-12">
                    <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">No messages yet</p>
                    <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                      Start the conversation with your patient
                    </p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <motion.div
                      key={message.message_id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${message.sender_type === "doctor" ? "justify-end" : "justify-start"}`}
                    >
                      <div className={`max-w-[70%] ${
                        message.sender_type === "doctor"
                          ? "bg-blue-600 text-white rounded-tl-2xl rounded-tr-2xl rounded-bl-2xl"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-white rounded-tl-2xl rounded-tr-2xl rounded-br-2xl"
                      } p-4 shadow-md`}>
                        <p className="text-sm whitespace-pre-wrap">{message.message}</p>
                        <p className={`text-xs mt-2 ${
                          message.sender_type === "doctor" 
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
                    placeholder="Type your message..."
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
          </div>

          {/* Patient Info Sidebar (Desktop) */}
          <div className="hidden lg:block w-80 border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-y-auto">
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Patient Information</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">Name</p>
                    <p className="font-medium text-gray-800 dark:text-white">{consultation?.patient_name}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">Age</p>
                    <p className="font-medium text-gray-800 dark:text-white">{consultation?.patient_age} years</p>
                  </div>
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">Gender</p>
                    <p className="font-medium text-gray-800 dark:text-white">{consultation?.patient_gender}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">Phone</p>
                    <p className="font-medium text-gray-800 dark:text-white">{consultation?.patient_phone}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">Email</p>
                    <p className="font-medium text-gray-800 dark:text-white break-all">{consultation?.patient_email}</p>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Diagnosis</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">Tumor Type</p>
                    <p className="font-medium text-gray-800 dark:text-white capitalize">
                      {consultation?.tumor_type.replace("_", " ")}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">Confidence</p>
                    <p className="font-medium text-gray-800 dark:text-white">
                      {consultation ? (parseFloat(consultation.confidence) * 100).toFixed(1) : 0}%
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">Status</p>
                    <p className="font-medium text-gray-800 dark:text-white capitalize">{consultation?.status}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Clinical Insights Modal */}
      {showClinicalPanel && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between z-10">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Clinical Analysis - {consultation?.patient_name}
              </h2>
              <button
                onClick={() => setShowClinicalPanel(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X size={24} className="text-gray-600 dark:text-gray-400" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Diagnosis Summary */}
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-l-4 border-blue-600">
                <h3 className="font-semibold text-lg mb-2 text-gray-800 dark:text-white">Diagnosis</h3>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                  {consultation?.tumor_type.replace(/_/g, ' ').toUpperCase()}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Confidence: {consultation ? (parseFloat(consultation.confidence) * 100).toFixed(1) : 0}%
                </p>
              </div>

              {clinicalInsights ? (
                <>
                  {/* Affected Regions */}
                  {clinicalInsights.affected_regions && clinicalInsights.affected_regions.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-lg mb-3 text-gray-800 dark:text-white">Affected Brain Regions</h3>
                      <div className="space-y-2">
                        {clinicalInsights.affected_regions.map((region, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <span className="font-medium text-gray-800 dark:text-white">{region.region}</span>
                            <div className="flex items-center gap-3">
                              <span className={`px-2 py-1 rounded text-xs font-bold ${
                                region.severity === 'High' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                                region.severity === 'Moderate' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                                'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                              }`}>
                                {region.severity}
                              </span>
                              <span className="text-sm font-semibold text-gray-800 dark:text-white">{region.confidence}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Growth Risk */}
                  {clinicalInsights.growth_risk && (
                    <div>
                      <h3 className="font-semibold text-lg mb-3 text-gray-800 dark:text-white">Growth Risk Assessment</h3>
                      <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-gray-600 dark:text-gray-400">Risk Level:</span>
                          <span className={`font-bold text-lg ${
                            clinicalInsights.growth_risk.risk_level === 'Critical' || clinicalInsights.growth_risk.risk_level === 'High' ? 'text-red-600' :
                            clinicalInsights.growth_risk.risk_level === 'Moderate' ? 'text-yellow-600' : 'text-green-600'
                          }`}>
                            {clinicalInsights.growth_risk.risk_level} ({clinicalInsights.growth_risk.risk_score}/100)
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                          {clinicalInsights.growth_risk.base_assessment}
                        </p>
                        {clinicalInsights.growth_risk.risk_factors && clinicalInsights.growth_risk.risk_factors.length > 0 && (
                          <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                            {clinicalInsights.growth_risk.risk_factors.map((factor, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-orange-600 mt-1">•</span>
                                <span>{factor}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Clinical Summary */}
                  {clinicalInsights.clinical_summary && (
                    <div>
                      <h3 className="font-semibold text-lg mb-3 text-gray-800 dark:text-white">Clinical Summary</h3>
                      <div className="space-y-3">
                        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                          <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Clinical Impression:</p>
                          <p className="text-gray-800 dark:text-gray-200">{clinicalInsights.clinical_summary.clinical_impression}</p>
                        </div>
                        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                          <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Recommendations:</p>
                          <p className="text-gray-800 dark:text-gray-200">{clinicalInsights.clinical_summary.recommendation}</p>
                        </div>
                        {clinicalInsights.clinical_summary.differential_diagnosis && clinicalInsights.clinical_summary.differential_diagnosis.length > 0 && (
                          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Differential Diagnosis:</p>
                            <ul className="space-y-1">
                              {clinicalInsights.clinical_summary.differential_diagnosis.map((diagnosis, idx) => (
                                <li key={idx} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                  <span>•</span>
                                  <span>{diagnosis}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Patient Explanation */}
                  {clinicalInsights.patient_explanation && (
                    <div>
                      <h3 className="font-semibold text-lg mb-3 text-gray-800 dark:text-white">Patient-Friendly Explanation</h3>
                      <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg space-y-2 text-sm">
                        <p className="text-gray-700 dark:text-gray-300">
                          <strong>Simple Explanation:</strong> {clinicalInsights.patient_explanation.simple_explanation}
                        </p>
                        <p className="text-gray-700 dark:text-gray-300">
                          <strong>Next Steps:</strong> {clinicalInsights.patient_explanation.next_steps}
                        </p>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-6 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <p className="text-yellow-800 dark:text-yellow-200 mb-2 font-semibold">
                    ⚠️ Clinical insights data not available
                  </p>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    This might be because:
                  </p>
                  <ul className="text-sm text-yellow-700 dark:text-yellow-300 mt-2 space-y-1 ml-4">
                    <li>• The patient's MRI analysis data is not in memory (server restart)</li>
                    <li>• The session has expired</li>
                    <li>• The analysis was done before this feature was added</li>
                  </ul>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-3">
                    You can still download the full medical report below if available.
                  </p>
                </div>
              )}

              {/* Download Report Button */}
              {consultation?.report_id && (
                <button
                  onClick={() => window.open(`https://ensembrain-ai.onrender.com/download-report/${consultation.report_id}`, '_blank')}
                  className="w-full py-3 px-4 rounded-lg text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-95 flex items-center justify-center gap-2 transition-all"
                >
                  <FileText size={20} />
                  Download Full Medical Report (PDF)
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
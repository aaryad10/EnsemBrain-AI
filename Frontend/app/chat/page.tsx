// "use client"

// import type React from "react"
// import { useState, useEffect } from "react"
// import axios from "axios"
// import { Home, Upload, MessageSquare, Menu, X, ChevronRight, Moon, Sun, LogOut } from "lucide-react"
// import Link from "next/link"
// import { useRouter } from "next/navigation"

// interface ChatMessage {
//   role: "user" | "assistant"
//   content: string
// }

// export default function ChatPage() {
//   const [sidebarOpen, setSidebarOpen] = useState(false)
//   const [chatHistory, setChatHistory] = useState<ChatMessage[]>([])
//   const [chatInput, setChatInput] = useState("")
//   const [isTyping, setIsTyping] = useState(false)
//   const [error, setError] = useState<string | null>(null)
//   const [sessionId, setSessionId] = useState<string | null>(null)
//   const [theme, setTheme] = useState("light")
//   const router = useRouter()

//   useEffect(() => {
//     const savedTheme = localStorage.getItem("theme") || "light"
//     setTheme(savedTheme)
//     document.documentElement.classList.toggle("dark", savedTheme === "dark")

//     const token = localStorage.getItem("token")
//     const storedSessionId = localStorage.getItem("sessionId")
//     const storedHistory = localStorage.getItem("chatHistory")

//     if (!token) {
//       router.push("/login")
//       return
//     }
//     if (!storedSessionId) {
//       router.push("/")
//       return
//     }
//     setSessionId(storedSessionId)
//     if (storedHistory) {
//       setChatHistory(JSON.parse(storedHistory))
//     }
//   }, [router])

//   const toggleTheme = () => {
//     const newTheme = theme === "light" ? "dark" : "light"
//     setTheme(newTheme)
//     localStorage.setItem("theme", newTheme)
//     document.documentElement.classList.toggle("dark")
//   }

//   const handleLogout = () => {
//     localStorage.removeItem("token")
//     router.push("/login")
//   }

//   const handleChatSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()
//     if (!chatInput.trim() || !sessionId) return
//     const newHistory = [...chatHistory, { role: "user", content: chatInput }]
//     setChatHistory(newHistory)
//     setChatInput("")
//     setIsTyping(true)
//     localStorage.setItem("chatHistory", JSON.stringify(newHistory))

//     try {
//       const response = await axios.post(
//         "http://localhost:3000/chat",
//         {
//           message: chatInput,
//           session_id: sessionId,
//           conversation_history: newHistory,
//         },
//         { headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` } }
//       )
//       const assistantResponse = response.data.response
//       const updatedHistory = [...newHistory, { role: "assistant", content: assistantResponse }]
//       setChatHistory(updatedHistory)
//       localStorage.setItem("chatHistory", JSON.stringify(updatedHistory))
//     } catch (err) {
//       console.error("Chat error:", err)
//       setError("Failed to get assistant response. Please try again.")
//     } finally {
//       setIsTyping(false)
//     }
//   }

//   if (!sessionId) {
//     return <div className="min-h-screen flex items-center justify-center dark:bg-gray-900">No session available. Redirecting to Home...</div>
//   }

//   return (
//     <div className="min-h-screen bg-gray-100 dark:bg-gray-900 font-poppins relative">
//       <header className="fixed top-0 left-0 right-0 z-30 bg-gradient-to-r from-blue-900 to-purple-800 text-white shadow-lg">
//         <div className="container mx-auto px-4 py-4 flex items-center justify-between">
//           <button className="md:hidden mr-4 text-white focus:outline-none" onClick={() => setSidebarOpen(!sidebarOpen)}>
//             {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
//           </button>
//           <div className="text-center md:text-left flex-1">
//             <h1 className="text-2xl md:text-3xl font-bold drop-shadow-md glow-text">Brain Tumor Detection</h1>
//             <p className="mt-1 text-sm md:text-base text-blue-100 italic">AI-Powered MRI Analysis for Brain Tumors</p>
//           </div>
//           <button onClick={toggleTheme} className="text-white">
//             {theme === "light" ? <Moon size={24} /> : <Sun size={24} />}
//           </button>
//         </div>
//       </header>
    

//       <aside
//         className={`fixed top-0 left-0 z-20 h-full w-64 pt-20 bg-gradient-to-b from-blue-900 to-purple-800 text-white transform transition-transform duration-300 ease-in-out ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 glass-sidebar`}
//       >
//         <nav className="p-4">
//           <ul className="space-y-4">
//             <li>
//               <Link
//                 href="/"
//                 className="flex items-center p-3 rounded-lg hover:bg-white/10 transition-all hover:scale-105 hover:shadow-glow"
//               >
//                 <Home className="mr-3" size={20} />
//                 <span>Home</span>
//               </Link>
//             </li>
//             <li>
//               <Link
//                 href="/analysis"
//                 className="flex items-center p-3 rounded-lg hover:bg-white/10 transition-all hover:scale-105 hover:shadow-glow"
//               >
//                 <Upload className="mr-3" size={20} />
//                 <span>Analysis</span>
//               </Link>
//             </li>
//             <li>
//               <Link
//                 href="/chat"
//                 className="flex items-center p-3 rounded-lg bg-white/20 transition-all hover:scale-105 shadow-glow"
//               >
//                 <MessageSquare className="mr-3" size={20} />
//                 <span>Chatbot</span>
//               </Link>
//             </li>
//             <li>
//               <button
//                 onClick={handleLogout}
//                 className="flex items-center p-3 rounded-lg hover:bg-white/10 transition-all hover:scale-105 hover:shadow-glow"
//               >
//                 <LogOut className="mr-3" size={20} />
//                 <span>Logout</span>
//               </button>
//             </li>
//           </ul>
//         </nav>
//       </aside>

//       <main className="pt-24 md:pl-64 min-h-screen bg-gradient-to-tr from-blue-50 to-white dark:from-gray-800 dark:to-gray-900">
//         <div className="container mx-auto px-4 py-8 max-w-screen-lg">
//           <div className="glass-card fade-in-bounce dark:bg-gray-800">
//             <div className="p-6">
//               <h2 className="text-xl md:text-2xl font-bold mb-6 gradient-text flex items-center">
//                 <MessageSquare className="mr-2" size={24} />
//                 AI Medical Assistant Chatbot
//               </h2>

//               <div className="glass-chat p-4 rounded-lg max-h-96 overflow-y-auto mb-6 dark:bg-gray-700">
//                 {chatHistory.length > 0 ? (
//                   <div className="space-y-4">
//                     {chatHistory.map((message, index) => (
//                       <div
//                         key={index}
//                         className={`p-3 rounded-lg ${
//                           message.role === "user"
//                             ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100 ml-8"
//                             : "bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200 mr-8"
//                         }`}
//                       >
//                         <p className="text-sm">
//                           <strong>{message.role === "user" ? "You" : "Assistant"}:</strong> {message.content}
//                         </p>
//                       </div>
//                     ))}
//                     {isTyping && (
//                       <div className="flex space-x-2 justify-start items-center">
//                         <div className="typing-dot"></div>
//                         <div className="typing-dot"></div>
//                         <div className="typing-dot"></div>
//                       </div>
//                     )}
//                   </div>
//                 ) : (
//                   <p className="text-gray-500 dark:text-gray-400 italic">Start chatting with the AI assistant</p>
//                 )}
//               </div>

//               {error && <div className="text-red-500 text-sm mb-4 text-center">{error}</div>}

//               <form onSubmit={handleChatSubmit} className="flex items-center">
//                 <input
//                   type="text"
//                   value={chatInput}
//                   onChange={(e) => setChatInput(e.target.value)}
//                   placeholder="Ask a follow-up question..."
//                   className="flex-1 p-3 rounded-l-md border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
//                 />
//                 <button
//                   type="submit"
//                   disabled={isTyping || !chatInput.trim()}
//                   className="p-3 bg-blue-600 text-white rounded-r-md hover:bg-blue-700 disabled:opacity-50 transition-all"
//                 >
//                   <ChevronRight size={20} />
//                 </button>
//               </form>
//             </div>
//           </div>
//         </div>
//       </main>
//     </div>
//   )
// }


"use client";

import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Home, Upload, MessageSquare, Menu, X, ChevronRight, Moon, Sun, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface PredictionResult {
  predicted_class: string;
  confidence: number;
  heatmap: string;
}

interface ApiResponse {
  status: "success";
  response: string;
  session_id: string;
  prediction?: PredictionResult;
}

export default function ChatPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [theme, setTheme] = useState("light");
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const chatContainerRef = useRef<HTMLDivElement>(null); // For auto-scroll

  // Initialize chat and session
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);
    document.documentElement.classList.toggle("dark", savedTheme === "dark");

    const token = localStorage.getItem("token");
    const storedSessionId = localStorage.getItem("sessionId"); // Match this key with upload component
    const storedResult = localStorage.getItem("predictionResult");

    console.log("Chat init:", { token: !!token, storedSessionId, storedResult });
    if (!token) {
      router.push("/login");
      setLoading(false);
      return;
    }
    if (!storedSessionId) {
      setError("No session found. Please upload an MRI scan via the Analysis page.");
      setLoading(false);
      return;
    }
    setSessionId(storedSessionId);

    const initializeChat = async () => {
      setIsTyping(true);
      try {
        if (storedResult) {
          const parsedResult = JSON.parse(storedResult);
          console.log("Initializing with result:", parsedResult);
          const response = await axios.post<ApiResponse>(
            "http://localhost:3000/chat",
            {
              message: "", // Trigger initial response
              session_id: storedSessionId,
              conversation_history: [],
            },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          console.log("Initial response:", response.data);
          const initialResponse = response.data.response;
          const initialHistory = [{ role: "assistant", content: initialResponse }];
          setChatHistory(initialHistory);
          localStorage.setItem("chatHistory", JSON.stringify(initialHistory));
        } else {
          setChatHistory([{ role: "assistant", content: "No prediction available. Please upload an MRI scan via the Analysis page." }]);
        }
      } catch (err) {
        console.error("Init error:", err.response?.data || err.message);
        setError("Failed to load initial chat. Ensure an MRI was uploaded.");
        setChatHistory([{ role: "assistant", content: "No prediction available. Please upload an MRI scan via the Analysis page." }]);
      } finally {
        setIsTyping(false);
        setLoading(false);
      }
    };

    initializeChat();
  }, [router]);

  // Handle chat submission
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !sessionId) {
      console.log("Submit aborted:", { chatInput, sessionId });
      return;
    }
    const newHistory = [...chatHistory, { role: "user", content: chatInput }];
    setChatHistory(newHistory);
    setChatInput("");
    setIsTyping(true);
    localStorage.setItem("chatHistory", JSON.stringify(newHistory));
    console.log("Sending chat:", { message: chatInput, sessionId, history: newHistory });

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
      console.log("Chat response:", response.data);
      const assistantResponse = response.data.response;
      const updatedHistory = [...newHistory, { role: "assistant", content: assistantResponse }];
      setChatHistory(updatedHistory);
      localStorage.setItem("chatHistory", JSON.stringify(updatedHistory));
    } catch (err) {
      console.error("Chat error:", err.response?.data || err.message);
      setError("Failed to get response. Check console or try again.");
      setChatHistory([...newHistory, { role: "assistant", content: "Error: Could not connect to assistant." }]);
    } finally {
      setIsTyping(false);
      // Auto-scroll to latest message
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }
    }
  };

  // Rest of your component (sidebar, main content, theme toggle, logout) remains unchanged
  // ... (keep the HTML structure as is, just update the refs and classes if needed)

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar and Toggle Button */}
      <aside
        className={`fixed inset-y-0 left-0 w-64 transform transition-transform duration-300 ease-in-out ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 glass-sidebar p-4 bg-gradient-to-b from-blue-900 to-purple-800 text-white`}
      >
        <nav className="p-4">
          <ul className="space-y-4">
            <li>
              <Link href="/" className="flex items-center p-3 rounded-lg hover:bg-white/10 transition-all hover:scale-105 hover:shadow-glow">
                <Home className="mr-3" size={20} /> <span>Home</span>
              </Link>
            </li>
            <li>
              <Link href="/analysis" className="flex items-center p-3 rounded-lg hover:bg-white/10 transition-all hover:scale-105 hover:shadow-glow">
                <Upload className="mr-3" size={20} /> <span>Analysis</span>
              </Link>
            </li>
            <li>
              <Link href="/chat" className="flex items-center p-3 rounded-lg bg-white/20 transition-all hover:scale-105 shadow-glow">
                <MessageSquare className="mr-3" size={20} /> <span>Chatbot</span>
              </Link>
            </li>
            <li>
              <button onClick={() => { localStorage.clear(); router.push("/login"); }} className="flex items-center p-3 rounded-lg hover:bg-white/10 transition-all hover:scale-105 hover:shadow-glow">
                <LogOut className="mr-3" size={20} /> <span>Logout</span>
              </button>
            </li>
          </ul>
        </nav>
      </aside>

      <main className="pt-24 md:pl-64 min-h-screen bg-gradient-to-tr from-blue-50 to-white dark:from-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4 py-8 max-w-screen-lg">
          <div className="glass-card fade-in-bounce dark:bg-gray-800">
            <div className="p-6">
              <h2 className="text-xl md:text-2xl font-bold mb-6 gradient-text flex items-center">
                <MessageSquare className="mr-2" size={24} /> AI Medical Assistant Chatbot
              </h2>

              <div ref={chatContainerRef} className="glass-chat p-4 rounded-lg max-h-96 overflow-y-auto mb-6 dark:bg-gray-700">
                {chatHistory.length > 0 ? (
                  <div className="space-y-4">
                    {chatHistory.map((message, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg ${
                          message.role === "user"
                            ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100 ml-8"
                            : "bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200 mr-8"
                        }`}
                      >
                        <p className="text-sm">
                          <strong>{message.role === "user" ? "You" : "Assistant"}:</strong> {message.content}
                        </p>
                      </div>
                    ))}
                    {isTyping && (
                      <div className="flex space-x-2 justify-start items-center">
                        <div className="typing-dot"></div>
                        <div className="typing-dot"></div>
                        <div className="typing-dot"></div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400 italic">Start chatting with the AI assistant</p>
                )}
              </div>

              {error && <div className="text-red-500 text-sm mb-4 text-center">{error}</div>}

              <form onSubmit={handleChatSubmit} className="flex items-center">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask a follow-up question..."
                  className="flex-1 p-3 rounded-l-md border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={isTyping || !chatInput.trim()}
                  className="p-3 bg-blue-600 text-white rounded-r-md hover:bg-blue-700 disabled:opacity-50 transition-all"
                >
                  <ChevronRight size={20} />
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
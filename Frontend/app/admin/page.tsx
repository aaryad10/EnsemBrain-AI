"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import { Home, Upload, MessageSquare, Menu, X, Brain, Moon, Sun, LogOut } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function AdminPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [theme, setTheme] = useState("light")
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
    }
    const savedTheme = localStorage.getItem("theme") || "light"
    setTheme(savedTheme)
    document.documentElement.classList.toggle("dark", savedTheme === "dark")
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

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 font-poppins relative">
      <header className="fixed top-0 left-0 right-0 z-30 bg-gradient-to-r from-blue-900 to-purple-800 text-white shadow-lg">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button className="md:hidden mr-4 text-white focus:outline-none" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <div className="text-center md:text-left flex-1">
            <h1 className="text-2xl md:text-3xl font-bold drop-shadow-md glow-text">Admin Dashboard</h1>
            <p className="mt-1 text-sm md:text-base text-blue-100 italic">Manage and Review</p>
          </div>
          <button onClick={toggleTheme} className="text-white">
            {theme === "light" ? <Moon size={24} /> : <Sun size={24} />}
          </button>
        </div>
      </header>

      <aside
        className={`fixed top-0 left-0 z-20 h-full w-64 pt-20 bg-gradient-to-b from-blue-900 to-purple-800 text-white transform transition-transform duration-300 ease-in-out ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
      >
        <nav className="h-full p-4">
          <ul className="space-y-2">
            <li>
              <Link
                href="/"
                className="flex items-center p-3 rounded-lg hover:bg-white/10 transition-all hover:scale-105 hover:shadow-glow"
              >
                <Home className="mr-3" size={20} />
                <span>Home</span>
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard"
                className="flex items-center p-3 rounded-lg hover:bg-white/10 transition-all hover:scale-105 hover:shadow-glow"
              >
                <Upload className="mr-3" size={20} />
                <span>Dashboard</span>
              </Link>
            </li>
            <li>
              <Link
                href="/analysis"
                className="flex items-center p-3 rounded-lg hover:bg-white/10 transition-all hover:scale-105 hover:shadow-glow"
              >
                <MessageSquare className="mr-3" size={20} />
                <span>Analysis</span>
              </Link>
            </li>
            <li>
              <button
                onClick={handleLogout}
                className="flex items-center p-3 rounded-lg hover:bg-white/10 transition-all hover:scale-105 hover:shadow-glow"
              >
                <LogOut className="mr-3" size={20} />
                <span>Logout</span>
              </button>
            </li>
          </ul>
        </nav>
      </aside>

      <main className="pt-24 md:pl-64 min-h-screen bg-gradient-to-tr from-blue-50 to-white dark:from-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4 py-8 max-w-screen-lg">
          <div className="glass-card p-6 text-center dark:bg-gray-800">
            <h2 className="text-xl md:text-2xl font-bold mb-4 gradient-text">Admin Dashboard</h2>
            <p className="text-gray-500 dark:text-gray-400">This is a placeholder for admin functionalities. Features like user management, data review, and analytics will be added here.</p>
            <p className="mt-4">Contact support for more details: <a href="mailto:aarya.deshpande231@vit.edu" className="text-blue-500 hover:underline">aarya.deshpande231@vit.edu</a></p>
          </div>
        </div>
      </main>
    </div>
  )
}
"use client";

import Link from "next/link";
import { Brain } from "lucide-react";
import { BrainCircuit } from "lucide-react";
import { motion } from "framer-motion";

export default function WhoWeServePage() {
  const section = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="glass-header fixed top-0 inset-x-0 z-50"
      >
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl brand-gradient-bg flex items-center justify-center">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold brand-gradient-text">EnsemBrain</span>
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/solutions" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">Solutions</Link>
            <Link href="/who-we-serve" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">Who We Serve</Link>
            <Link href="/about" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">About</Link>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/team"
              className="px-4 py-2 rounded-lg text-white brand-gradient-bg hover:opacity-95"
            >
              Tumor Symptoms
            </Link>
          </div>
        </nav>
      </motion.header>

      {/* Centered Hero and Solutions Section */}
      <main className="flex-grow flex items-center justify-center bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
        <div className="text-center max-w-7xl">
          <motion.div
            variants={section}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.5 }}
            className="flex flex-col items-center"
          >
            <div className="glass-card p-8 justify-center">
              <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-4 text-center">
                <span className="brand-gradient-text">Who</span><br />
                <span className="">We Serve</span>
              </h1>
              <p className="text-lg text-black-600 dark:text-black-300 brand-gradient-text text-center">
                Discover how EnsemBrain's advanced MRI analysis simplifies tumor detection with cutting-edge technology and expert insights.EnsemBrain supports patients, neurologists, and healthcare providers with precise MRI analysis and personalized care solutions.
              </p>
            </div>

            <motion.div
              variants={section}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.5 }}
              className="mt-8 text-center"
            >
              <h2 className="text-3xl font-bold mb-8 brand-gradient-text">Our Clients</h2>
              <div className="flex flex-wrap justify-center gap-3">
                {["Patients", "Neurologists", "Healthcare Providers"].map((label) => (
                  <span
                    key={label}
                    className="px-4 py-2 rounded-full text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200
                               hover:bg-blue-100 transition dark:bg-gray-800 dark:text-blue-300 dark:border-gray-700"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.6 }}
            className="w-full h-full mt-8"
          >
            {/* <img src="/doctor.jpg" alt="Doctor" className="rounded-xl shadow-2xl w-full h-auto" /> */}
          </motion.div>
        </div>
      </main>
    </div>
  )
}
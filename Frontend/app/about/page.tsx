"use client";

import Link from "next/link";
import { Brain } from "lucide-react";
import { BrainCircuit } from "lucide-react"; // Added for consistency with logo
import { motion } from "framer-motion";

export default function AboutPage() {
  const section = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="glass-header fixed top-0 inset-x-0 z-50"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl brand-gradient-bg flex items-center justify-center">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold brand-gradient-text">EnsemBrain</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/solutions" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">Solutions</Link>
            <Link href="/who-we-serve" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">Who We Serve</Link>
            <Link href="/about" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">About</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/Lets-connect"
              className="px-4 py-2 rounded-full bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition dark:bg-gray-800 dark:text-blue-300 dark:border-gray-700"
            >
              Let's Connect
            </Link>
          </div>
        </div>
      </motion.header>

      <main className="flex-grow flex items-center justify-center bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 p-4">
        <div className="text-center max-w-7xl">
          <motion.div
            variants={section}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.5 }}
            className="flex flex-col items-center mt-16" // Added mt-16 to create space above
          >
            <div className="glass-card p-8">
              <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-4 text-center">
                <span className="brand-gradient-text">About</span><br />
                <span className="">EnsemBrain</span>
              </h1>
              <p className="mb-8 text-lg text-black-600 dark:text-black-300 brand-gradient-text text-center">
                EnsemBrain is an AI-powered platform for brain tumor detection using MRI scans. Our ensemble models provide accurate predictions to assist medical professionals and patients. We focus on glioma, meningioma, pituitary tumors, and more.
              </p>
            </div>

            <motion.div
              variants={section}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.5 }}
              className="mt-8 text-center"
            >
              <h2 className="text-3xl font-bold mb-8 brand-gradient-text">Our Team</h2>
              <div className="grid md:grid-cols-3 gap-8">
                <motion.div
                  variants={section}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.5 }}
                  className="text-center"
                >
                  <img src="/team-member1.jpg" alt="Team Member 1" className="w-full h-64 object-cover mb-4 rounded-lg shadow-md hover:shadow-lg transition-shadow" />
                  <h3 className="font-bold text-black-600 dark:text-black-300 brand-gradient-text">Aarya Deshpande</h3>
                  <p className="text-white dark:text-gray-200">B.Tech - VIT, Pune - Batch 2027 | Data Analyst | UI/UX</p>
                </motion.div>
                <motion.div
                  variants={section}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.5 }}
                  className="text-center"
                >
                  <img src="/team-member2.jpg" alt="Team Member 2" className="w-full h-64 object-cover mb-4 rounded-lg shadow-md hover:shadow-lg transition-shadow" />
                  <h3 className="font-bold text-black-600 dark:text-black-300 brand-gradient-text">Kalpesh Devre</h3>
                  <p className="text-white dark:text-gray-200">B.Tech - VIT, Pune - Batch 2027 | Backend Developer | UI/UX</p>
                </motion.div>
                <motion.div
                  variants={section}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.5 }}
                  className="text-center"
                >
                  <img src="/team-member3.jpg" alt="Team Member 3" className="w-full h-64 object-cover mb-4 rounded-lg shadow-md hover:shadow-lg transition-shadow" />
                  <h3 className="font-bold text-black-600 dark:text-black-300 brand-gradient-text">Falguni Maniyar</h3>
                  <p className="text-white dark:text-gray-200">B.Tech - VIT, Pune - Batch 2027 | AIML</p>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BrainCircuit, Shield, FileText, Lock, Eye } from 'lucide-react';

export default function PrivacyTermsPage() {
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms'>('privacy');

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="glass-header fixed top-0 inset-x-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              EnsemBrain
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 transition-colors">
              Home
            </Link>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <div className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 flex-1">
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-900/20 mb-6">
              <Shield className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Legal & Privacy
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Your trust is our priority. Learn how we protect your data and outline our terms.
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-4 mb-8 bg-white/90 dark:bg-gray-800/50 backdrop-blur-lg rounded-xl p-2 border border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setActiveTab('privacy')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
                activeTab === 'privacy'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <Lock className="w-5 h-5" />
              Privacy Policy
            </button>
            <button
              onClick={() => setActiveTab('terms')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
                activeTab === 'terms'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <FileText className="w-5 h-5" />
              Terms of Service
            </button>
          </div>

          {/* Content */}
          <div className="bg-white/90 dark:bg-gray-800/50 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8">
            {activeTab === 'privacy' ? (
              <div className="prose prose-blue dark:prose-invert max-w-none">
                <div className="mb-6 text-sm text-gray-500 dark:text-gray-400">
                  Last Updated: November 2024
                </div>

                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Privacy Policy</h2>
                
                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">1. Information We Collect</h3>
                  <div className="text-gray-600 dark:text-gray-300 space-y-3">
                    <p><strong>Personal Information:</strong> Name, email, phone number, date of birth, gender, and location during registration.</p>
                    <p><strong>Medical Data:</strong> MRI scans, medical history, symptoms, allergies, medications, and consultation notes.</p>
                    <p><strong>Usage Data:</strong> Login times, pages visited, features used, and device information for analytics.</p>
                    <p><strong>Doctor Credentials:</strong> Medical licenses, qualifications, specializations, and years of experience.</p>
                  </div>
                </section>

                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">2. How We Use Your Information</h3>
                  <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                    <li>Provide AI-powered tumor detection and analysis</li>
                    <li>Match patients with qualified doctors based on specialization</li>
                    <li>Generate medical reports and visualizations</li>
                    <li>Facilitate secure doctor-patient communication</li>
                    <li>Improve AI model accuracy through anonymized feedback</li>
                    <li>Send appointment reminders and notifications</li>
                    <li>Comply with legal and regulatory requirements</li>
                  </ul>
                </section>

                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">3. Data Security & Encryption</h3>
                  <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-600 p-4 rounded-r-lg">
                    <div className="flex items-start gap-3">
                      <Lock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-1" />
                      <div className="text-gray-700 dark:text-gray-300 space-y-2">
                        <p><strong>SHA-256 Encryption:</strong> All passwords are hashed using industry-standard cryptographic algorithms.</p>
                        <p><strong>Field-Level Encryption:</strong> Medical records and sensitive data are encrypted at rest in our PostgreSQL database.</p>
                        <p><strong>JWT Authentication:</strong> Secure token-based authentication with role-based access control (RBAC).</p>
                        <p><strong>HTTPS/TLS:</strong> All data transmission is encrypted using SSL/TLS protocols.</p>
                        <p><strong>HIPAA Compliance:</strong> We follow HIPAA guidelines for protected health information (PHI).</p>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">4. Data Sharing & Disclosure</h3>
                  <div className="text-gray-600 dark:text-gray-300 space-y-3">
                    <p><strong>With Doctors:</strong> Your medical data is shared only with doctors you explicitly choose for consultation.</p>
                    <p><strong>Anonymized Research:</strong> De-identified data may be used for AI model training and medical research (no personal identifiers).</p>
                    <p><strong>Legal Requirements:</strong> We may disclose data if required by law, court order, or government regulation.</p>
                    <p><strong>Third Parties:</strong> We do NOT sell your data to advertisers, marketers, or third-party companies.</p>
                  </div>
                </section>

                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">5. Your Rights</h3>
                  <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                    <li><strong>Access:</strong> Request a copy of your data at any time</li>
                    <li><strong>Correction:</strong> Update or correct inaccurate information</li>
                    <li><strong>Deletion:</strong> Request deletion of your account and data (subject to legal retention requirements)</li>
                    <li><strong>Export:</strong> Download your medical reports and history</li>
                    <li><strong>Consent Withdrawal:</strong> Opt-out of non-essential communications</li>
                  </ul>
                </section>

                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">6. Data Retention</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    Medical records are retained for 7 years as per healthcare regulations. Account data is deleted within 90 days of account closure, 
                    except where retention is required by law.
                  </p>
                </section>

                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">7. Cookies & Tracking</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    We use essential cookies for authentication and session management. Analytics cookies help us improve the platform. 
                    You can disable non-essential cookies in your browser settings.
                  </p>
                </section>

                <section>
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">8. Contact Us</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    For privacy concerns, data requests, or questions, contact us at:{' '}
                    <a href="mailto:privacy@ensembrain.com" className="text-blue-600 hover:underline">
                      privacy@ensembrain.com
                    </a>
                  </p>
                </section>
              </div>
            ) : (
              <div className="prose prose-blue dark:prose-invert max-w-none">
                <div className="mb-6 text-sm text-gray-500 dark:text-gray-400">
                  Last Updated: November 2024
                </div>

                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Terms of Service</h2>
                
                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">1. Acceptance of Terms</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    By accessing or using EnsemBrain, you agree to be bound by these Terms of Service. If you do not agree, 
                    please do not use our platform. These terms apply to all users (patients and doctors).
                  </p>
                </section>

                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">2. Platform Purpose</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    EnsemBrain is a diagnostic support tool that uses AI to detect brain tumors from MRI scans. 
                    <strong className="text-red-600"> It is NOT a substitute for professional medical advice, diagnosis, or treatment.</strong>
                    {' '}Always consult a qualified healthcare provider for medical decisions.
                  </p>
                </section>

                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">3. User Responsibilities</h3>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-gray-800 dark:text-white mb-2">For Patients:</h4>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                        <li>Provide accurate medical information and symptoms</li>
                        <li>Upload legitimate MRI scans (not falsified or altered)</li>
                        <li>Do not rely solely on AI results; consult with doctors</li>
                        <li>Respect doctor availability and appointment schedules</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 dark:text-white mb-2">For Doctors:</h4>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                        <li>Provide valid medical credentials and licenses</li>
                        <li>Review AI reports thoroughly before final diagnosis</li>
                        <li>Maintain professional ethics and patient confidentiality</li>
                        <li>Update availability and respond to consultations promptly</li>
                      </ul>
                    </div>
                  </div>
                </section>

                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">4. AI Limitations & Disclaimers</h3>
                  <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-600 p-4 rounded-r-lg">
                    <div className="text-gray-700 dark:text-gray-300 space-y-2">
                      <p><strong>Not 100% Accurate:</strong> While our AI achieves 96%+ accuracy, errors can occur. False positives and false negatives are possible.</p>
                      <p><strong>Not FDA Approved:</strong> EnsemBrain is a research and educational tool, not cleared by medical regulatory bodies.</p>
                      <p><strong>Emergency Cases:</strong> If you have severe symptoms (sudden vision loss, seizures, severe headaches), seek immediate emergency care.</p>
                    </div>
                  </div>
                </section>

                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">5. Payment & Billing</h3>
                  <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
                    <li>AI screening is free for all users</li>
                    <li>Doctor consultations: First 72 hours free, then paid plans apply</li>
                    <li>All fees are non-refundable unless services are not delivered</li>
                    <li>Subscription cancellations take effect at the end of the billing cycle</li>
                  </ul>
                </section>

                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">6. Intellectual Property</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    All AI models, code, designs, and content on EnsemBrain are proprietary and protected by copyright. 
                    You may not copy, reproduce, or reverse-engineer our technology without written permission.
                  </p>
                </section>

                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">7. Account Termination</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    We reserve the right to suspend or terminate accounts that violate these terms, engage in fraudulent activity, 
                    or misuse the platform. Users may also request account deletion at any time.
                  </p>
                </section>

                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">8. Limitation of Liability</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    EnsemBrain is provided "as is" without warranties. We are not liable for medical outcomes, misdiagnoses, 
                    or damages arising from platform use. Maximum liability is limited to the amount paid by the user in the past 12 months.
                  </p>
                </section>

                <section className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">9. Changes to Terms</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    We may update these terms periodically. Continued use of the platform after changes constitutes acceptance. 
                    Major changes will be communicated via email.
                  </p>
                </section>

                <section>
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">10. Governing Law</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    These terms are governed by the laws of India. Disputes will be resolved through arbitration in Mumbai, Maharashtra.
                  </p>
                </section>
              </div>
            )}
          </div>

          {/* Contact Section */}
          <div className="mt-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-center text-white">
            <p className="mb-2">Questions about our policies?</p>
            <a href="mailto:legal@ensembrain.com" className="font-semibold hover:underline">
              legal@ensembrain.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BrainCircuit, ChevronDown, ChevronUp, Search, HelpCircle } from 'lucide-react';

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState('');

  const faqs = [
    {
      category: "General",
      questions: [
        {
          q: "What is EnsemBrain?",
          a: "EnsemBrain is an AI-powered medical platform that uses ensemble deep learning to detect brain tumors from MRI scans with 95%+ accuracy. We connect patients with expert neurologists for personalized consultations."
        },
        {
          q: "How accurate is the AI detection?",
          a: "Our ensemble model combining EfficientNet, ResNet, and weighted stacking achieves 96%+ accuracy across 4 tumor classes (Glioma, Meningioma, Pituitary, No Tumor). However, AI results are always verified by licensed doctors before final diagnosis."
        },
        {
          q: "Is EnsemBrain a replacement for my doctor?",
          a: "No. EnsemBrain is a diagnostic support tool. Our AI provides initial screening, but final diagnosis and treatment decisions must be made by qualified medical professionals. We facilitate doctor consultations as part of our service."
        }
      ]
    },
    {
      category: "For Patients",
      questions: [
        {
          q: "How do I upload my MRI scan?",
          a: "After registering, go to your dashboard and click 'Upload MRI'. We accept DICOM, JPG, PNG formats. The AI analyzes your scan within seconds and provides a detailed report with tumor classification, segmentation, and confidence scores."
        },
        {
          q: "Is my medical data safe and private?",
          a: "Yes. We use enterprise-grade encryption (SHA-256), HIPAA-compliant storage, and field-level database encryption. Your data is never shared without explicit consent. All communications are secured with JWT authentication."
        },
        {
          q: "What happens after AI analysis?",
          a: "You receive an AI report with visualizations (Grad-CAM heatmaps, tumor segmentation). You can then request a doctor consultation. The first 72 hours of chat with your matched doctor is completely free."
        },
        {
          q: "How much does it cost?",
          a: "AI screening is FREE. Doctor consultations are free for the first 72 hours. Extended consultations and follow-ups have nominal fees starting from ₹500. Check our Pricing page for details."
        },
        {
          q: "Can I get a second opinion?",
          a: "Absolutely. You can request consultations with multiple doctors from our network. Your AI report and medical history are accessible to all doctors you connect with (with your permission)."
        }
      ]
    },
    {
      category: "For Doctors",
      questions: [
        {
          q: "How do I join as a doctor?",
          a: "Click 'Join as Doctor' and complete the registration form with your medical credentials, specialization, and experience. Our team verifies your credentials within 24-48 hours."
        },
        {
          q: "What are the requirements to join?",
          a: "You must be a licensed neurologist, neurosurgeon, or radiologist with valid medical registration. Provide proof of qualification, years of experience, and specialization areas."
        },
        {
          q: "How are patients matched to me?",
          a: "Our intelligent algorithm matches patients based on tumor type, location, your specialization, experience level, and geographic proximity. You receive AI-screened cases with detailed reports."
        },
        {
          q: "Can I set my own availability?",
          a: "Yes. Configure your working days, hours, break times, and consultation slot duration. Our system prevents double-bookings and respects your schedule."
        }
      ]
    },
    {
      category: "Technical & Security",
      questions: [
        {
          q: "What AI models does EnsemBrain use?",
          a: "We use an ensemble of EfficientNet B3, ResNet-50, and weighted stacking for classification. For segmentation, we use U-Net with Conditional Random Fields (CRF). Explainability is provided via Grad-CAM and Integrated Gradients."
        },
        {
          q: "Can the AI detect tumor growth over time?",
          a: "Yes. Our Tumor Progression Estimator compares sequential scans to detect growth, regression, or stability. The Comparison Tab provides color-coded visualizations of changes."
        },
        {
          q: "What if the AI and doctor disagree?",
          a: "Doctor's diagnosis always takes precedence. Doctors can mark AI predictions as verified/disagreed and provide annotations. This feedback loop helps improve our AI model over time."
        },
        {
          q: "Is the platform mobile-friendly?",
          a: "Yes. EnsemBrain is fully responsive and works seamlessly on mobile, tablet, and desktop. We also support dark mode for comfortable viewing."
        }
      ]
    }
  ];

  const filteredFaqs = faqs.map(category => ({
    ...category,
    questions: category.questions.filter(faq =>
      faq.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.a.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.questions.length > 0);

  const toggleQuestion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  let globalIndex = 0;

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
            <Link href="/faq" className="text-blue-600 dark:text-blue-400 font-medium">
              FAQ
            </Link>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <div className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 flex-1">
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-900/20 mb-6">
              <HelpCircle className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Frequently Asked Questions
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Everything you need to know about EnsemBrain. Can't find your answer? Contact our support team.
            </p>
          </div>

          {/* Search Bar */}
          <div className="mb-10">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search for questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          {/* FAQ Categories */}
          <div className="space-y-8">
            {filteredFaqs.map((category, catIndex) => (
              <div key={catIndex}>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                  <span className="w-1 h-6 bg-gradient-to-b from-blue-600 to-purple-600 rounded-full"></span>
                  {category.category}
                </h2>
                <div className="space-y-3">
                  {category.questions.map((faq) => {
                    const currentIndex = globalIndex++;
                    return (
                      <div
                        key={currentIndex}
                        className="bg-white/90 dark:bg-gray-800/50 backdrop-blur-lg rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
                      >
                        <button
                          onClick={() => toggleQuestion(currentIndex)}
                          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                        >
                          <span className="font-semibold text-gray-900 dark:text-white pr-4">
                            {faq.q}
                          </span>
                          {openIndex === currentIndex ? (
                            <ChevronUp className="w-5 h-5 text-blue-600 flex-shrink-0" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                          )}
                        </button>
                        {openIndex === currentIndex && (
                          <div className="px-6 pb-4 text-gray-600 dark:text-gray-300 leading-relaxed border-t border-gray-100 dark:border-gray-700 pt-4">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Contact Section */}
          <div className="mt-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-center text-white">
            <h3 className="text-2xl font-bold mb-3">Still have questions?</h3>
            <p className="mb-6 opacity-90">Our support team is here to help you 24/7</p>
            <Link
              href="/contact"
              className="inline-block px-6 py-3 bg-white text-blue-600 rounded-lg font-medium hover:bg-gray-100 transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
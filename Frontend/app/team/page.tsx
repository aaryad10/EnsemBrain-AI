'use client';

import React from 'react';
import Link from 'next/link';
import { Brain, CheckCircle, ArrowRight, AlertCircle, BrainCircuit } from 'lucide-react';

export default function TumorSymptoms() {
  const tumors = [
    {
      name: "Glioma",
      color: "blue",
      bgLight: "bg-blue-100",
      bgDark: "dark:bg-blue-900/20",
      textColor: "text-blue-600",
      textColorDark: "dark:text-blue-400",
      icon: Brain,
      description: "Tumors that develop from glial cells in the brain or spinal cord, varying from slow-growing to aggressive types.",
      symptoms: [
        "Persistent headaches (often worse in morning)",
        "Seizures or convulsions",
        "Progressive muscle weakness",
        "Memory problems or cognitive changes",
        "Nausea and vomiting"
      ],
      readMoreLink: "https://www.mayoclinic.org/diseases-conditions/glioma/symptoms-causes/syc-20350251"
    },
    {
      name: "Meningioma",
      color: "green",
      bgLight: "bg-green-100",
      bgDark: "dark:bg-green-900/20",
      textColor: "text-green-600",
      textColorDark: "dark:text-green-400",
      icon: Brain,
      description: "The most common type of brain tumor, typically benign and slow-growing, arising from the meninges covering the brain.",
      symptoms: [
        "Gradual vision changes or double vision",
        "Headaches that progressively worsen",
        "Hearing loss or ringing in ears",
        "Memory loss or confusion",
        "Seizures"
      ],
      readMoreLink: "https://www.mayoclinic.org/diseases-conditions/meningioma/symptoms-causes/syc-20355643"
    },
    {
      name: "Pituitary",
      color: "purple",
      bgLight: "bg-purple-100",
      bgDark: "dark:bg-purple-900/20",
      textColor: "text-purple-600",
      textColorDark: "dark:text-purple-400",
      icon: Brain,
      description: "Tumors of the pituitary gland that can affect hormone production and nearby structures like the optic nerves.",
      symptoms: [
        "Vision problems (especially peripheral vision loss)",
        "Unexplained weight changes",
        "Persistent headaches",
        "Fatigue and weakness",
        "Hormonal imbalances (irregular periods, decreased libido)"
      ],
      readMoreLink: "https://www.mayoclinic.org/diseases-conditions/pituitary-tumors/symptoms-causes/syc-20350548"
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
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
            <Link href="/solutions" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 transition-colors">
              Solutions
            </Link>
            <Link href="/who-we-serve" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 transition-colors">
              Who We Serve
            </Link>
            <Link href="/about" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 transition-colors">
              About
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/team"
              className="px-4 py-2 rounded-lg text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-95 transition-opacity"
            >
              Tumor Symptoms
            </Link>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <div className="pt-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Brain Tumor Symptoms Guide
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Understanding the common symptoms of different brain tumor types can help with early detection and treatment.
          </p>
          <div className="flex items-center justify-center gap-2 mt-4 text-amber-600 dark:text-amber-400">
            <AlertCircle className="w-5 h-5" />
            <p className="text-sm font-medium">
              If you experience these symptoms, consult a healthcare professional immediately
            </p>
          </div>
        </div>

        {/* Three Tumor Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {tumors.map((tumor, index) => {
            const Icon = tumor.icon;
            return (
              <div
                key={index}
                className={`bg-white/90 dark:bg-gray-800/50 backdrop-blur-lg rounded-2xl shadow-lg p-8 cursor-pointer group hover:scale-[1.02] hover:-translate-y-2 transition-all duration-300 ${
                  index === 0 ? 'border-l-4 border-blue-500' : 
                  index === 1 ? 'border-l-4 border-green-500' : 
                  'border-l-4 border-purple-500'
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`w-16 h-16 rounded-2xl ${tumor.bgLight} ${tumor.bgDark} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <Icon className={`w-8 h-8 ${tumor.textColor}`} />
                </div>

                <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">
                  {tumor.name}
                </h3>

                <p className="text-gray-600 dark:text-gray-400 mb-6 text-sm leading-relaxed">
                  {tumor.description}
                </p>

                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${tumor.bgLight.replace('bg-', 'bg-opacity-100 bg-')}`}></span>
                    Common Symptoms
                  </h4>
                  <ul className="space-y-2">
                    {tumor.symptoms.map((symptom, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <CheckCircle className={`w-4 h-4 ${tumor.textColor} flex-shrink-0 mt-0.5`} />
                        <span>{symptom}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={tumor.readMoreLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between group/link"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className={`${tumor.textColor} ${tumor.textColorDark} font-medium group-hover/link:underline text-sm`}>
                    Read More Articles
                  </span>
                  <ArrowRight className={`w-5 h-5 ${tumor.textColor} group-hover/link:translate-x-1 transition-transform`} />
                </a>
              </div>
            );
          })}
        </div>

        {/* Disclaimer */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6 text-center">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            <strong>Important:</strong> This information is for educational purposes only and should not replace professional medical advice. 
            Symptoms can vary greatly between individuals, and many conditions share similar symptoms. Always consult with a qualified 
            healthcare provider for proper diagnosis and treatment.
          </p>
        </div>
      </div>
      </div>
    </div>
  );
}